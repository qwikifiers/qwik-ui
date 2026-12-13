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
import { useBoundSignal } from '../../utils/bound-signal';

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

  const checkedSig = useBoundSignal(props['bind:checked'], false);
  const checkboxRef = useSignal<HTMLDivElement>();
  useContextProvider(CheckboxContext, checkedSig);

  const notifiedCheckedSig = useSignal<boolean>();

  useTask$(function onChangeTask({ track }) {
    const checked = track(() => checkedSig.value);
    const previousChecked = notifiedCheckedSig.value;
    notifiedCheckedSig.value = checked;
    if (previousChecked === undefined || previousChecked === checked) return;

    onChange$?.(checked);
  });

  // Handle the toggle of the checked state when the item is selected trough the keyboard or click.
  const toggleChecked$ = $(() => {
    checkedSig.value = !checkedSig.value;
  });

  const {
    handleClick$,
    handleKeyDown$,
    handlePointerMove$,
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
      onPointerMove$={[handlePointerMove$, props.onPointerMove$]}
      onPointerOver$={props.onPointerOver$}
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
