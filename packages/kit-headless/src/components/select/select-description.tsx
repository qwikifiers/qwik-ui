import { PropsOf, Slot, component$, useContext } from '@builder.io/qwik';
import SelectContextId from './select-context';

type SelectDescriptionProps = Omit<PropsOf<'div'>, 'id'>;

export const HSelectDescription = component$((props: SelectDescriptionProps) => {
  const context = useContext(SelectContextId);
  const descriptionId = `${context.localId}-description`;

  return (
    <div
      data-disabled={context.isDisabledSig.value ? '' : undefined}
      {...props}
      id={descriptionId}
    >
      <Slot />
    </div>
  );
});
