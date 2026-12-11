import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const clicks = useSignal(0);

  return (
    <Modal.Root onShow$={() => new Promise<void>(() => undefined)}>
      <Modal.Trigger class="modal-trigger">Open Modal</Modal.Trigger>
      <Modal.Panel class="modal-panel">
        <Modal.Title>Pending onShow$</Modal.Title>
        <button onClick$={() => clicks.value++}>clicks: {clicks.value}</button>
        <Modal.Close class="modal-close">Close</Modal.Close>
      </Modal.Panel>
    </Modal.Root>
  );
});

// internal
import styles from '../snippets/modal.css?inline';
