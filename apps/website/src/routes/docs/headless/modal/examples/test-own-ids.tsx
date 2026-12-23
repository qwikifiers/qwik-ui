import { component$, useSignal } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

export default component$(() => {
  const hasDetails = useSignal(false);

  return (
    <Modal.Root>
      <Modal.Trigger>Open invoice</Modal.Trigger>
      <Modal.Panel>
        <Modal.Title id="invoice-title">Invoice 42</Modal.Title>
        <Modal.Description id="invoice-summary">Due on Friday</Modal.Description>
        <button onClick$={() => (hasDetails.value = true)}>Show details</button>
        {hasDetails.value && (
          <Modal.Root>
            <Modal.Trigger>Open details</Modal.Trigger>
            <Modal.Panel>
              <Modal.Title id="details-title">Invoice lines</Modal.Title>
              <Modal.Close>Close details</Modal.Close>
            </Modal.Panel>
          </Modal.Root>
        )}
      </Modal.Panel>
    </Modal.Root>
  );
});
