import { component$, useSignal } from '@builder.io/qwik';
import { Modal, Popover } from '@qwik-ui/headless';

export default component$(() => {
  const isModalOpen = useSignal(false);

  return (
    <>
      <Popover.Root>
        <Popover.Trigger>Open menu</Popover.Trigger>
        <Popover.Panel>
          <Popover.Close onClick$={() => (isModalOpen.value = true)}>
            Delete…
          </Popover.Close>
        </Popover.Panel>
      </Popover.Root>
      <Modal.Root bind:show={isModalOpen}>
        <Modal.Panel>
          <Modal.Title>Delete?</Modal.Title>
          <Modal.Close>Cancel</Modal.Close>
        </Modal.Panel>
      </Modal.Root>
    </>
  );
});
