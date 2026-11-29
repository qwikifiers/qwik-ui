import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Combobox, Modal } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const isOpen = useSignal(false);

  return (
    <Modal.Root bind:show={isOpen}>
      <Modal.Trigger>Open modal</Modal.Trigger>
      <Modal.Panel>
        <Modal.Title>Pick a fruit</Modal.Title>
        <Combobox.Root class="combobox-root">
          <Combobox.Label class="combobox-label">Fruits</Combobox.Label>
          <Combobox.Control class="combobox-control">
            <Combobox.Input class="combobox-input" />
            <Combobox.Trigger class="combobox-trigger">Show fruits</Combobox.Trigger>
          </Combobox.Control>
          <Combobox.Popover class="combobox-popover" gutter={8}>
            {['Apple', 'Banana', 'Cherry'].map((fruit) => (
              <Combobox.Item key={fruit} class="combobox-item">
                <Combobox.ItemLabel>{fruit}</Combobox.ItemLabel>
              </Combobox.Item>
            ))}
          </Combobox.Popover>
        </Combobox.Root>
      </Modal.Panel>
    </Modal.Root>
  );
});

// internal
import styles from '../snippets/combobox.css?inline';
