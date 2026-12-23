import { PropsOf, Slot, component$, useContext } from '@builder.io/qwik';
import { groupContextId } from './combobox-context';

type HComboboxGroupLabelProps = Omit<PropsOf<'div'>, 'id'>;

export const HComboboxGroupLabel = component$((props: HComboboxGroupLabelProps) => {
  const groupContext = useContext(groupContextId);

  return (
    <div data-group-label {...props} id={groupContext.groupLabelId}>
      <Slot />
    </div>
  );
});
