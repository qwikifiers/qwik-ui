import {
  component$,
  useContext,
  useContextProvider,
  $,
  sync$,
  type PropsOf,
  Slot,
  useSignal,
  useTask$,
} from '@builder.io/qwik';
import { ChecklistContext } from './checklist-context';
import { CheckboxContext } from '../checkbox/checkbox-context';

export const ChecklistSelectAll = component$((props: PropsOf<'li'>) => {
  const context = useContext(ChecklistContext);
  const isAllCheckedSig = useSignal(false);
  const isMixedSig = useSignal(false);

  useTask$(function followItems({ track }) {
    const items = track(() => context.items.value);
    isAllCheckedSig.value = items.length > 0 && items.every(Boolean);
    isMixedSig.value = !isAllCheckedSig.value && items.some(Boolean);
  });

  useContextProvider(CheckboxContext, isAllCheckedSig);

  const toggleAll$ = $(() => {
    const isChecked = !isAllCheckedSig.value;
    context.items.value = context.items.value.map(() => isChecked);
  });

  const handleKeyDownSync$ = sync$((e: KeyboardEvent) => {
    if (e.key === ' ') {
      e.preventDefault();
    }
  });

  const handleKeyDown$ = $((e: KeyboardEvent) => {
    if (e.key === ' ') {
      toggleAll$();
    }
  });

  return (
    <li
      tabIndex={0}
      role="checkbox"
      aria-checked={isMixedSig.value ? 'mixed' : isAllCheckedSig.value ? 'true' : 'false'}
      id="selectAll"
      data-qds-selectall
      {...props}
      onClick$={[toggleAll$, props.onClick$]}
      onKeyDown$={[handleKeyDownSync$, handleKeyDown$, props.onKeyDown$]}
    >
      <Slot />
    </li>
  );
});
