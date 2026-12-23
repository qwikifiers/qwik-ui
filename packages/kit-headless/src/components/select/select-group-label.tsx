import { PropsOf, Slot, component$, useContext } from '@builder.io/qwik';
import { groupContextId } from './select-context';

type SelectLabelProps = Omit<PropsOf<'div'>, 'id'>;

export const HSelectGroupLabel = component$<SelectLabelProps>((props) => {
  const groupContext = useContext(groupContextId);

  return (
    <div data-group-label {...props} id={groupContext.groupLabelId}>
      <Slot />
    </div>
  );
});
