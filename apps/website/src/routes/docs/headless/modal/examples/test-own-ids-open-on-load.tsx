import { component$, useSignal } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

export default component$(() => {
  const isOpen = useSignal(true);

  return (
    <Modal.Root bind:show={isOpen}>
      <Modal.Panel>
        <Modal.Title id="invoice-title">Invoice 42</Modal.Title>
        <Modal.Close>Close</Modal.Close>
      </Modal.Panel>
    </Modal.Root>
  );
});
