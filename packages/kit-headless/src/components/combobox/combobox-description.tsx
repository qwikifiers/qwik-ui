import { PropsOf, Slot, component$, useContext } from '@builder.io/qwik';
import { comboboxContextId } from './combobox-context';

type HComboboxDescriptionProps = Omit<PropsOf<'div'>, 'id'>;

export const HComboboxDescription = component$((props: HComboboxDescriptionProps) => {
  const context = useContext(comboboxContextId);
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
