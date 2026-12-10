import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  useStyles$(`
    .test-fade { animation: fadeOut 0.3s forwards; }
    .test-fade[data-open] { animation: fadeIn 0.3s forwards; }
    @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
    @keyframes fadeOut { from { opacity: 1 } to { opacity: 0 } }
  `);
  const saves = useSignal(0);

  return (
    <>
      <Modal.Root>
        <Modal.Trigger class="modal-trigger">Open Modal</Modal.Trigger>
        <Modal.Panel class="modal-panel test-fade">
          <Modal.Title>Close buttons</Modal.Title>
          <Modal.Close onClick$={() => saves.value++}>Save</Modal.Close>
          <Modal.Close>Cancel</Modal.Close>
        </Modal.Panel>
      </Modal.Root>
      <p data-testid="saves">saves: {saves.value}</p>
    </>
  );
});

// internal
import styles from '../snippets/modal.css?inline';
