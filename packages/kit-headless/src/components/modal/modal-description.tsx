import { PropsOf, Slot, component$, useContext } from '@builder.io/qwik';
import { modalContextId } from './modal-context';

export type ModalDescriptionProps = Omit<PropsOf<'p'>, 'id'>;

export const HModalDescription = component$((props: ModalDescriptionProps) => {
  const context = useContext(modalContextId);

  const descriptionId = `${context.localId}-description`;

  return (
    <p {...props} id={descriptionId}>
      <Slot />
    </p>
  );
});
