import { component$, useSignal } from '@builder.io/qwik';
import { Modal, Popover } from '@qwik-ui/headless';

export default component$(() => {
  const isOpen = useSignal(false);

  return (
    <Modal.Root bind:show={isOpen}>
      <Modal.Trigger>Open modal</Modal.Trigger>
      <Modal.Panel>
        <Modal.Title>Popovers in a modal</Modal.Title>
        <input aria-label="Name" />
        <Popover.Root>
          <Popover.Trigger>Open popover</Popover.Trigger>
          <Popover.Panel>
            <button>Inside popover</button>
          </Popover.Panel>
        </Popover.Root>
        <Popover.Root manual>
          <Popover.Trigger>Open manual popover</Popover.Trigger>
          <Popover.Panel>Inside manual popover</Popover.Panel>
        </Popover.Root>
      </Modal.Panel>
    </Modal.Root>
  );
});
