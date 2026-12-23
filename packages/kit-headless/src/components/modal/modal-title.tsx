import { PropsOf, Slot, component$, useContext, useTask$ } from '@builder.io/qwik';
import { isServer } from '@builder.io/qwik/build';
import { modalContextId } from './modal-context';

export type ModalTitleProps = PropsOf<'h2'>;

export const HModalTitle = component$((props: ModalTitleProps) => {
  const context = useContext(modalContextId);

  const titleId = props.id ?? `${context.localId}-title`;

  useTask$(function tellPanel() {
    if (isServer) return;
    context.titleIdSig.value = titleId;
  });

  return (
    <h2 {...props} id={titleId} data-qui-modal-title={context.localId}>
      <Slot />
    </h2>
  );
});
