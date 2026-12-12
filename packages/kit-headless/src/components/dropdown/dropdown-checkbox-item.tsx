import {
  $,
  QRL,
  Signal,
  Slot,
  component$,
  sync$,
  useContextProvider,
  useSignal,
  useTask$,
} from '@builder.io/qwik';

import { CheckboxContext } from '../checkbox/checkbox-context';
import { DropdownItemProps } from './dropdown-item';
import { useDropdownItem } from './use-dropdown-item';

export type DropdownCheckboxItemProps = {
  /**
   * A signal that controls the current checked value (controlled).
   */
  'bind:checked'?: Signal<boolean>;

  /**
   * QRL handler that runs when the checked value changes.
   */
  onChange$?: QRL<(checked: boolean) => void>;
} & Omit<DropdownItemProps, 'onChange$'>;

export const HDropdownCheckboxItem = component$((props: DropdownCheckboxItemProps) => {
  const {
    disabled,
    onChange$,
    closeOnSelect = false,
    'bind:checked': _givenCheckedSig,
    ...rest
  } = props;

  const checkedSig = useSignal<boolean>(false);
  const checkboxRef = useSignal<HTMLDivElement>();
  useContextProvider(CheckboxContext, checkedSig);

  useTask$(function reactiveUserChecked({ track }) {
    const bindCheckedSig = props['bind:checked'];
    if (!bindCheckedSig) return;
    track(() => bindCheckedSig.value);

    checkedSig.value = bindCheckedSig.value ?? checkedSig.value;
  });

  useTask$(function onChangeTask({ track }) {
    track(() => checkedSig.value);

    onChange$?.(checkedSig.value);
  });

  // Handle the toggle of the checked state when the item is selected trough the keyboard or click.
  const toggleChecked$ = $(() => {
    checkedSig.value = !checkedSig.value;
  });

  const {
    handleClick$,
    handleKeyDown$,
    handlePointerOver$,
    itemId,
    itemRef,
    isHighlightedSig,
  } = useDropdownItem({ ...props, onItemSelect: toggleChecked$, closeOnSelect });

  //Prevent default behavior for certain keys. This needs to be sync to prevent default behavior and can't be implemented in useDropdownItem.
  const handleKeyDownSync$ = sync$((e: KeyboardEvent) => {
    const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'Home', 'End', 'Enter', ' '];
    if (keys.includes(e.key)) {
      e.preventDefault();
    }
  });

  return (
    <div
      onClick$={[handleClick$, props.onClick$]}
      tabIndex={-1}
      id={itemId}
      onKeyDown$={[handleKeyDownSync$, handleKeyDown$, props.onKeyDown$]}
      onPointerOver$={[handlePointerOver$, props.onPointerOver$]}
      ref={itemRef}
      role="menuitemcheckbox"
      aria-disabled={disabled === true ? 'true' : 'false'}
      data-disabled={disabled}
      aria-checked={checkedSig.value ? 'true' : 'false'}
      data-highlighted={isHighlightedSig.value}
      data-checked={checkedSig.value}
      data-close-on-select={props.closeOnSelect}
      data-menu-item
    >
      <div ref={checkboxRef} style={{ pointerEvents: 'none' }} {...rest}>
        <Slot />
      </div>
    </div>
  );
});
