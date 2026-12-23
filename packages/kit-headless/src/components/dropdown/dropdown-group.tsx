import {
  DropdownGroupContext,
  dropdownContextId,
  dropdownGroupContextId,
} from './dropdown-context';
import {
  PropsOf,
  Slot,
  component$,
  useContext,
  useContextProvider,
  useId,
} from '@builder.io/qwik';

type DropdownGroupProps = PropsOf<'div'>;

export const HDropdownGroup = component$((props: DropdownGroupProps) => {
  const context = useContext(dropdownContextId);
  const groupId = useId();
  const groupLabelId = `${context.localId}-${groupId}-group-label`;

  const dropdownGroupContext: DropdownGroupContext = {
    groupLabelId,
  };

  useContextProvider(dropdownGroupContextId, dropdownGroupContext);

  return (
    <div aria-labelledby={groupLabelId} role="group" {...props}>
      <Slot />
    </div>
  );
});
