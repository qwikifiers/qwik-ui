import { component$, useSignal } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import { Modal, Popover } from '@qwik-ui/headless';

export default component$(() => {
  const location = useLocation();
  const isModalOpen = useSignal(false);
  const keepsRunning = location.url.searchParams.has('pending');

  return (
    <>
      <Popover.Root>
        <Popover.Trigger>Open menu</Popover.Trigger>
        <Popover.Panel>
          <Popover.Close
            onClick$={async () => {
              isModalOpen.value = true;
              if (keepsRunning) await new Promise<void>(() => undefined);
            }}
          >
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
