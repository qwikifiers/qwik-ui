import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const isOpen = useSignal(false);
  const closeCount = useSignal(0);

  return (
    <>
      <button onClick$={() => (isOpen.value = true)} class="modal-trigger">
        Open Modal
      </button>
      <p data-testid="close-count">onClose count: {closeCount.value}</p>
      <Modal.Root bind:show={isOpen} onClose$={() => closeCount.value++}>
        <Modal.Panel class="modal-panel">
          <Modal.Title>Closed from code</Modal.Title>
          <button onClick$={() => (isOpen.value = false)}>Done</button>
        </Modal.Panel>
      </Modal.Root>
    </>
  );
});

// internal
import styles from '../snippets/modal.css?inline';
