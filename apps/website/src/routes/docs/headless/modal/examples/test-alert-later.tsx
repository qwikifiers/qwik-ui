import { component$, useSignal } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

export default component$(() => {
  const isAlert = useSignal(false);

  return (
    <>
      <button onClick$={() => (isAlert.value = true)}>Make it an alert</button>
      <Modal.Root alert={isAlert.value}>
        <Modal.Trigger>Open modal</Modal.Trigger>
        <Modal.Panel>
          <Modal.Title>Unsaved changes</Modal.Title>
          <Modal.Close>Close</Modal.Close>
        </Modal.Panel>
      </Modal.Root>
    </>
  );
});
