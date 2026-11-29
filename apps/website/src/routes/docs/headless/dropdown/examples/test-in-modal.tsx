import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Dropdown, Modal } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const isOpen = useSignal(false);

  return (
    <Modal.Root bind:show={isOpen}>
      <Modal.Trigger>Open modal</Modal.Trigger>
      <Modal.Panel>
        <Modal.Title>Actions</Modal.Title>
        <Dropdown.Root>
          <Dropdown.Trigger class="dropdown-trigger">Open menu</Dropdown.Trigger>
          <Dropdown.Popover class="dropdown-popover" gutter={8}>
            {['Edit', 'Delete'].map((action) => (
              <Dropdown.Item key={action} class="dropdown-item">
                {action}
              </Dropdown.Item>
            ))}
          </Dropdown.Popover>
        </Dropdown.Root>
      </Modal.Panel>
    </Modal.Root>
  );
});

// internal
import styles from '../snippets/dropdown.css?inline';
