import {
  PropsOf,
  Signal,
  Slot,
  component$,
  useSignal,
  useContextProvider,
  useTask$,
  type QRL,
  useId,
} from '@builder.io/qwik';
import SelectContextId, { type SelectContext } from './select-context';
import { useCombinedRef } from '../../hooks/combined-refs';
import { outsidePressHandlers } from '../popover/modal-outside-press';
import { useModalPageScrollLock } from '../../utils/page-scroll';
import { useModalAriaHideOutside } from '../../utils/aria-hide-outside';
import { useBoundSignal } from '../../utils/bound-signal';

export type TItemsMap = Map<
  number,
  { value: string; displayValue: string; disabled: boolean }
>;

export type InternalSelectProps = {
  /** When a value is passed, we check if it's an actual item value, and get its index at pre-render time.
   **/
  _valuePropIndex?: number | null;

  /** Checks if the consumer added the label in their JSX */
  _label?: boolean;

  /** Our source of truth for the items. We get this at pre-render time in the inline component, that way we do not need to call native methods such as textContent.
   **/
  _itemsMap: TItemsMap;
};

export type TMultiple<M> = M extends true ? string[] : string;

const toValuesKey = (values: unknown[]) => JSON.stringify([...new Set(values)].sort());

/**
 *  Value sets an initial value for the select. If multiple is true, value is disabled
 *
 */
type TMultiValue =
  | { multiple: true; value?: never }
  | { multiple?: false; value?: string };

type TStringOrArray =
  | {
      multiple: true;
      /**
       * QRL handler that runs when a select value changes.
       * @param value The new value as a string.
       */
      onChange$?: QRL<(value: string[]) => void>;
    }
  | {
      multiple?: false;
      /**
       * QRL handler that runs when a select value changes.
       * @param value The new value as a string.
       */
      onChange$?: QRL<(value: string) => void>;
    };

export type SelectProps<M extends boolean = boolean> = Omit<
  PropsOf<'div'>,
  'onChange$'
> & {
  /** A signal that controls the current selected value (controlled). */
  'bind:value'?: Signal<TMultiple<M> | undefined>;

  /** A signal that controls the current open state (controlled). */
  'bind:open'?: Signal<boolean>;

  /** While the listbox is open, the rest of the page takes no pointer input and does not scroll. */
  modal?: boolean;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  'bind:displayValue'?: Signal<TMultiple<M> | undefined>;

  /**
   * QRL handler that runs when the listbox opens or closes.
   * @param open The new state of the listbox.
   *
   */
  onOpenChange$?: QRL<(open: boolean) => void>;

  /**
   *  The native scrollIntoView method is used to scroll the options into view when the user highlights an option. This allows customization of the scroll behavior.
   */
  scrollOptions?: ScrollIntoViewOptions;

  /**
   *  Enables looped behavior when the user navigates through the options using the arrow keys.
   */
  loop?: boolean;

  /**
   * The name of the select element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#name).
   */
  name?: string;

  /**
   * Specifies that the user must select a value before submitting the form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#required).
   */
  required?: boolean;

  /**
   * If `true`, prevents the user from interacting with the select.
   */
  disabled?: boolean;

  /**
   * If `true`, allows multiple selections.
   */
  multiple?: M;

  invalid?: boolean;
} & TMultiValue &
  TStringOrArray;

/* root component in select-inline.tsx */
export const HSelectImpl = component$<SelectProps<boolean> & InternalSelectProps>(
  (props: SelectProps<boolean> & InternalSelectProps) => {
    const {
      _itemsMap,
      _valuePropIndex: givenValuePropIndex,
      onChange$,
      onOpenChange$,
      scrollOptions: givenScrollOptions,
      loop: givenLoop,
      multiple = false,
      _label,
      name,
      required,
      disabled,
      invalid,
      modal,
      ...rest
    } = props;

    invalid;

    // refs
    const rootRef = useCombinedRef(props.ref);
    const triggerRef = useSignal<HTMLButtonElement>();
    const popoverRef = useSignal<HTMLElement>();
    const listboxRef = useSignal<HTMLUListElement>();
    const labelRef = useSignal<HTMLDivElement>();
    const groupRef = useSignal<HTMLDivElement>();
    const loop = givenLoop ?? false;

    // ids
    const localId = useId();

    // source of truth
    // Workaround: Qwik v1 drops other components' useComputed$ subscriptions on resume.
    const itemsMapSig = useSignal(_itemsMap);

    const selectedValuesSig = useSignal<string[]>(
      [_itemsMap.get(givenValuePropIndex ?? -1)?.value ?? []].flat(),
    );

    const highlightedIndexSig = useSignal<number | null>(givenValuePropIndex ?? null);

    useTask$(function followOptions({ track }) {
      const items = track(() => props._itemsMap);
      const isSameList =
        JSON.stringify([...items]) === JSON.stringify([...itemsMapSig.value]);
      if (isSameList) return;

      const highlightedValue = itemsMapSig.value.get(
        highlightedIndexSig.value ?? -1,
      )?.value;
      // Workaround: sets itemsMapSig by hand instead of a useComputed$.
      itemsMapSig.value = items;
      highlightedIndexSig.value =
        [...items].find(([, item]) => item.value === highlightedValue)?.[0] ?? null;
    });

    const isListboxOpenSig = useBoundSignal(props['bind:open'], false);
    const scrollOptions = givenScrollOptions ?? {
      behavior: 'smooth',
      block: 'center',
      inline: 'nearest',
    };

    const currDisplayValueSig = useSignal<string | string[]>();

    const initialLoadSig = useSignal<boolean>(true);
    const knownValuesKeySig = useSignal<string>();
    const highlightedItemRef = useSignal<HTMLLIElement>();
    const isDisabledSig = useSignal<boolean>(disabled ?? false);
    const isInvalidSig = useSignal<boolean>(props.invalid ?? false);
    const nameSig = useSignal(name);
    const isRequiredSig = useSignal(required ?? false);
    const isKeyboardFocusSig = useSignal<boolean>(false);
    const isMouseOverPopupSig = useSignal<boolean>(false);

    useTask$(({ track }) => {
      /**
       * We want the component to be invalid based on the presence of the     Select.ErrorMessage component. If passed through context as just a prop that won't work.
       *
       * my guess here, is props.invalid is a store under the hood, so it can track changes to the property, but when destructured, it's just a
       *
       * So we update a signal here so that the context can track it.
       */
      isInvalidSig.value = track(() => props.invalid ?? false);
    });

    useTask$(function followNameAndRequired({ track }) {
      nameSig.value = track(() => props.name);
      isRequiredSig.value = track(() => props.required) ?? false;
    });

    const context: SelectContext = {
      itemsMapSig,
      currDisplayValueSig,
      triggerRef,
      popoverRef,
      listboxRef,
      labelRef,
      groupRef,
      highlightedItemRef,
      localId,
      highlightedIndexSig,
      selectedValuesSig,
      isKeyboardFocusSig,
      isMouseOverPopupSig,
      isListboxOpenSig,
      scrollOptions,
      loop,
      multiple,
      nameSig,
      isRequiredSig,
      isDisabledSig,
      isInvalidSig,
    };

    useContextProvider(SelectContextId, context);

    useModalPageScrollLock(isListboxOpenSig, props, popoverRef);
    useModalAriaHideOutside(isListboxOpenSig, props, rootRef);

    useTask$(function reactiveUserValue({ track }) {
      const bindValueSig = props['bind:value'];
      if (!bindValueSig) return;
      track(() => bindValueSig.value);

      const boundValues = [bindValueSig.value]
        .flat()
        .filter((value) => typeof value === 'string');
      knownValuesKeySig.value = toValuesKey(boundValues);
      selectedValuesSig.value = boundValues;

      for (const [index, item] of itemsMapSig.value) {
        if (initialLoadSig.value && boundValues.includes(item.value)) {
          // for both SSR and CSR, we need to set the initial index
          context.highlightedIndexSig.value = index;
        }
      }
    });

    useTask$(function onOpenChangeTask({ track }) {
      track(() => isListboxOpenSig.value);

      if (!initialLoadSig.value) {
        onOpenChange$?.(isListboxOpenSig.value);
      }
    });

    useTask$(async function updateConsumerProps({ track }) {
      const bindValueSig = props['bind:value'];
      const bindDisplayTextSig = props['bind:displayValue'];
      const values = [...track(() => selectedValuesSig.value)];
      const items = [...track(() => itemsMapSig.value).values()];
      const displayValues = [];

      for (const value of values) {
        const item = items.find((option) => option.value === value);

        if (item) {
          displayValues.push(item.displayValue);
        }
      }

      const valuesKey = toValuesKey(values);
      const isPick = !initialLoadSig.value && valuesKey !== knownValuesKeySig.value;
      knownValuesKeySig.value = valuesKey;

      // sync the user's given signal when an option is selected
      if (isPick && bindValueSig) {
        const currUserSigValues = JSON.stringify(bindValueSig.value);
        const newUserSigValues = JSON.stringify(values);

        if (currUserSigValues !== newUserSigValues) {
          if (context.multiple) {
            bindValueSig.value = values;
          } else {
            bindValueSig.value = values[0];
          }
        }
      }

      context.currDisplayValueSig.value = displayValues;

      // sync the user's given signal for the display value
      if (bindDisplayTextSig && context.currDisplayValueSig.value) {
        bindDisplayTextSig.value = context.multiple
          ? context.currDisplayValueSig.value
          : context.currDisplayValueSig.value[0];
      }

      if (isPick && onChange$) {
        (onChange$ as QRL<(value: string | string[]) => void>)(
          context.multiple ? values : values[0],
        );
      }
    });

    useTask$(() => {
      initialLoadSig.value = false;
    });

    useTask$(({ track }) => {
      isDisabledSig.value = track(() => disabled ?? false);
    });

    return (
      <div
        role="group"
        ref={rootRef}
        // Workaround: Qwik v1 only drops this server attribute when null.
        data-open={context.isListboxOpenSig.value ? '' : null}
        data-closed={!context.isListboxOpenSig.value ? '' : null}
        data-disabled={isDisabledSig.value ? '' : undefined}
        data-invalid={context.isInvalidSig?.value ? '' : undefined}
        aria-invalid={context.isInvalidSig?.value}
        data-qui-select-root
        data-modal-scope={props.modal ? 'manual' : undefined}
        {...outsidePressHandlers(modal)}
        {...rest}
      >
        <Slot />
      </div>
    );
  },
);
