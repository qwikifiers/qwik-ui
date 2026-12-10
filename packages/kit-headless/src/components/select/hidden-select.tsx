import {
  $,
  PropsOf,
  component$,
  useContext,
  useSignal,
  useTask$,
} from '@builder.io/qwik';
import { isServer } from '@builder.io/qwik/build';
import SelectContextId from './select-context';
import { HiddenSelectOption } from './hidden-select-option';
import { VisuallyHidden } from '../../utils/visually-hidden';

export type AriaHiddenSelectProps = {
  /**
   * Describes the type of autocomplete functionality the input should provide if any. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input#htmlattrdefautocomplete).
   */
  autoComplete?: AutoFill;

  /** The text label for the select. */
  label?: string;

  /** HTML form input name. */
  name?: string;

  /** Sets the disabled state of the select and input. */
  disabled?: boolean;

  required?: boolean;
};

type SyncedChangeEvent = Event & { isFromSelect?: boolean };

export const HHiddenNativeSelect = component$(
  (props: AriaHiddenSelectProps & PropsOf<'select'>) => {
    const { label, autoComplete, ref, ...rest } = props;
    const context = useContext(SelectContextId);

    // modular forms does something with refs, doesn't seem we need it, and it overrides the ref we define here.
    const nativeSelectRef = useSignal<HTMLSelectElement>();
    const formValuesKeySig = useSignal<string>();

    useTask$(function syncNativeSelect({ track }) {
      const selectedValues = track(() => context.selectedValuesSig.value);
      const valuesKey = JSON.stringify([...selectedValues].sort());
      if (valuesKey === formValuesKeySig.value) return;
      formValuesKeySig.value = valuesKey;

      const nativeSelect = nativeSelectRef.value;
      if (isServer || !nativeSelect) return;

      const [, ...itemOptions] = nativeSelect.options;
      for (const option of itemOptions) {
        option.selected = selectedValues.includes(option.value);
      }

      nativeSelect.dispatchEvent(new Event('input', { bubbles: true }));
      const change: SyncedChangeEvent = new Event('change', { bubbles: true });
      change.isFromSelect = true;
      nativeSelect.dispatchEvent(change);
    });

    const followNativePick$ = $((e: SyncedChangeEvent, select: HTMLSelectElement) => {
      if (e.isFromSelect) return;
      const values = Array.from(select.selectedOptions)
        .filter((option) => option.index > 0)
        .map((option) => option.value);
      const valuesKey = JSON.stringify([...values].sort());
      if (valuesKey === formValuesKeySig.value) return;
      formValuesKeySig.value = valuesKey;
      context.selectedValuesSig.value = values;
    });

    // TODO: make conditional logic to show either input or select based on the size of the options.
    return (
      <VisuallyHidden>
        <div aria-hidden="true">
          <label>
            {label}
            <select
              ref={(element: HTMLSelectElement) => {
                nativeSelectRef.value = element;
                // @ts-expect-error modular forms ref function
                ref?.(element);
              }}
              onFocus$={() => {
                // override modular forms focus event
                context.triggerRef.value?.focus();
                return;
              }}
              multiple={context.multiple}
              tabIndex={-1}
              autocomplete={autoComplete}
              disabled={context.isDisabledSig.value ? true : undefined}
              required={context.required}
              name={context.name}
              // height is determined by its children
              style={{ height: '1px' }}
              {...rest}
              onChange$={[rest.onChange$, followNativePick$]}
            >
              <option />
              {Array.from(context.itemsMapSig.value.values()).map((item) => (
                <HiddenSelectOption
                  key={item.value}
                  value={item.value}
                  displayValue={item.displayValue}
                />
              ))}
            </select>
          </label>
        </div>
      </VisuallyHidden>
    );
  },
);
