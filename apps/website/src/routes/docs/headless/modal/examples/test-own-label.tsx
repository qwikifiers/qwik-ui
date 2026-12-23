import { component$ } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <Modal.Root>
      <Modal.Trigger>Open invoice</Modal.Trigger>
      <Modal.Panel aria-labelledby="invoice-heading" aria-describedby="invoice-note">
        <h2 id="invoice-heading">Invoice 42</h2>
        <p id="invoice-note">Due on Friday</p>
        <Modal.Close>Close</Modal.Close>
      </Modal.Panel>
    </Modal.Root>
  );
});
