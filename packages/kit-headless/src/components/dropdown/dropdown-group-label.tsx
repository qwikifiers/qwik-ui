import { PropsOf, Slot, component$, useContext } from '@builder.io/qwik';

import { dropdownGroupContextId } from './dropdown-context';

type DropdownLabelProps = Omit<PropsOf<'span'>, 'id'>;

export const HDropdownGroupLabel = component$<DropdownLabelProps>((props) => {
  const groupContext = useContext(dropdownGroupContextId);

  return (
    <span {...props} id={groupContext.groupLabelId}>
      <Slot />
    </span>
  );
});
