import {
  component$,
  type PropsOf,
  Slot,
  useContext,
  useSignal,
  useTask$,
} from '@builder.io/qwik';
import { CheckboxRoot } from '../checkbox/checkbox-root';
import { ChecklistContext } from './checklist-context';

interface ChecklistItemProps extends PropsOf<'div'> {
  _index?: number;
}

export const ChecklistItem = component$((props: ChecklistItemProps) => {
  const { _index } = props;

  if (_index === undefined) {
    throw new Error('Checklist Item must have an index.');
  }

  const context = useContext(ChecklistContext);
  const isCheckedSig = useSignal(context.items.value[_index] ?? false);

  useTask$(function followChecklist({ track }) {
    isCheckedSig.value = track(() => context.items.value[_index]) ?? false;
  });

  useTask$(function updateChecklist({ track }) {
    const isChecked = track(() => isCheckedSig.value);
    if (context.items.value[_index] === isChecked) return;
    context.items.value = context.items.value.map((item, index) =>
      index === _index ? isChecked : item,
    );
  });

  return (
    <CheckboxRoot as="li" bind:checked={isCheckedSig} index={_index}>
      <Slot />
    </CheckboxRoot>
  );
});
