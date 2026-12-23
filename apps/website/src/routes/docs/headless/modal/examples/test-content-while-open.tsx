import { component$, useSignal } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

export default component$(() => {
  const isOpen = useSignal(false);

  return (
    <Modal.Root bind:show={isOpen}>
      <Modal.Trigger>Open invoice</Modal.Trigger>
      <Modal.Panel>
        {isOpen.value && (
          <>
            <Modal.Title id="invoice-title">Invoice 42</Modal.Title>
            <Modal.Description>Due on Friday</Modal.Description>
          </>
        )}
        <Modal.Close>Close</Modal.Close>
      </Modal.Panel>
    </Modal.Root>
  );
});
