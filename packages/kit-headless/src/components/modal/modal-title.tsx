import { PropsOf, Slot, component$, useContext } from '@builder.io/qwik';
import { modalContextId } from './modal-context';

export type ModalTitleProps = Omit<PropsOf<'h2'>, 'id'>;

export const HModalTitle = component$((props: ModalTitleProps) => {
  const context = useContext(modalContextId);

  const titleId = `${context.localId}-title`;

  return (
    <h2 {...props} id={titleId}>
      <Slot />
    </h2>
  );
});
