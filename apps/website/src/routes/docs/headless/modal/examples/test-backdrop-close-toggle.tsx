import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const closesOnBackdrop = useSignal(true);

  return (
    <>
      <button onClick$={() => (closesOnBackdrop.value = !closesOnBackdrop.value)}>
        backdrop closes: {String(closesOnBackdrop.value)}
      </button>
      <Modal.Root closeOnBackdropClick={closesOnBackdrop.value}>
        <Modal.Trigger class="modal-trigger">Open Modal</Modal.Trigger>
        <Modal.Panel class="modal-panel">
          <Modal.Title>Backdrop close toggle</Modal.Title>
          <Modal.Close class="modal-close">Close</Modal.Close>
        </Modal.Panel>
      </Modal.Root>
    </>
  );
});

// internal
import styles from '../snippets/modal.css?inline';
