import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const isOpen = useSignal(false);
  const submits = useSignal(0);

  return (
    <>
      <button onClick$={() => (isOpen.value = true)}>Open from code</button>
      <p data-testid="submits">form submits: {submits.value}</p>
      <form preventdefault:submit onSubmit$={() => submits.value++}>
        <Modal.Root bind:show={isOpen}>
          <Modal.Trigger class="modal-trigger">Open Modal</Modal.Trigger>
          <Modal.Panel class="modal-panel">
            <Modal.Title>Modal in a form</Modal.Title>
            <Modal.Close class="modal-close">Cancel</Modal.Close>
          </Modal.Panel>
        </Modal.Root>
      </form>
    </>
  );
});

// internal
import styles from '../snippets/modal.css?inline';
