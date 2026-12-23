import { PropsOf, Slot, component$, useContext } from '@builder.io/qwik';
import { comboboxItemContextId } from './combobox-context';

type HComboboxItemLabelProps = Omit<PropsOf<'span'>, 'id'>;

export const HComboboxItemLabel = component$(({ ...props }: HComboboxItemLabelProps) => {
  const itemContext = useContext(comboboxItemContextId);

  return (
    <span tabIndex={-1} {...props} id={itemContext.itemLabelId}>
      <Slot />
    </span>
  );
});
