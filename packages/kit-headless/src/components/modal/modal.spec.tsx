import { component$ } from '@builder.io/qwik';
import { createDOM } from '@builder.io/qwik/testing';
import { Modal } from '../..';

const ClosedModal = component$(() => (
  <Modal.Root>
    <Modal.Trigger>Open modal</Modal.Trigger>
    <Modal.Panel>
      <Modal.Title>Modal title</Modal.Title>
    </Modal.Panel>
  </Modal.Root>
));

describe('GIVEN a page with a closed modal', () => {
  it(`WHEN an app renders it in a unit test with Qwik's createDOM, which has no global document
      THEN it renders without logging an error`, async () => {
    const logError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { screen, render } = await createDOM();

    await render(<ClosedModal />);
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(screen.querySelector('dialog')?.textContent).toBe('Modal title');
    expect(logError).not.toHaveBeenCalled();
  });
});
