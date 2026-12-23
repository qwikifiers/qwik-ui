import { PropsOf, Slot, component$, useContext, useTask$ } from '@builder.io/qwik';
import { isServer } from '@builder.io/qwik/build';
import { modalContextId } from './modal-context';

export type ModalDescriptionProps = PropsOf<'p'>;

export const HModalDescription = component$((props: ModalDescriptionProps) => {
  const context = useContext(modalContextId);

  const descriptionId = props.id ?? `${context.localId}-description`;

  useTask$(function tellPanel() {
    if (isServer) return;
    context.descriptionIdSig.value = descriptionId;
  });

  return (
    <p {...props} id={descriptionId} data-qui-modal-description={context.localId}>
      <Slot />
    </p>
  );
});
