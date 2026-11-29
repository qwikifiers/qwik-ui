import { component$, useSignal } from '@builder.io/qwik';
import { Modal, Tooltip } from '@qwik-ui/headless';

export default component$(() => {
  const isOpen = useSignal(false);

  return (
    <Modal.Root bind:show={isOpen}>
      <Modal.Trigger>Open modal</Modal.Trigger>
      <Modal.Panel>
        <Modal.Title>Tooltip in a modal</Modal.Title>
        <button>Other button</button>
        <Tooltip.Root>
          <Tooltip.Trigger>Tooltip trigger</Tooltip.Trigger>
          <Tooltip.Panel>Tooltip content</Tooltip.Panel>
        </Tooltip.Root>
      </Modal.Panel>
    </Modal.Root>
  );
});
