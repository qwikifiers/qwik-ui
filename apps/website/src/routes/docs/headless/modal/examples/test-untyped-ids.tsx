import { component$ } from '@builder.io/qwik';
import { Modal } from '@qwik-ui/headless';

const withId = (id: string): object => ({ id });

export default component$(() => {
  return (
    <Modal.Root>
      <Modal.Trigger>Open invoice</Modal.Trigger>
      <Modal.Panel>
        <Modal.Title {...withId('invoice-title')}>Invoice 42</Modal.Title>
        <Modal.Description {...withId('invoice-summary')}>
          Due on Friday
        </Modal.Description>
        <Modal.Close>Close</Modal.Close>
      </Modal.Panel>
    </Modal.Root>
  );
});
