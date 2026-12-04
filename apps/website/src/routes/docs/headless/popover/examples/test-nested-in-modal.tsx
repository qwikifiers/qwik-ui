import { component$, useSignal } from '@builder.io/qwik';
import { Dropdown, Modal, Popover, Select, Tooltip } from '@qwik-ui/headless';

export default component$(() => {
  const isOpen = useSignal(false);

  return (
    <Modal.Root bind:show={isOpen}>
      <Modal.Trigger>Open modal</Modal.Trigger>
      <Modal.Panel>
        <Modal.Title>Layers inside a popover</Modal.Title>
        <Popover.Root>
          <Popover.Trigger>Open popover</Popover.Trigger>
          <Popover.Panel>
            <Popover.Root manual>
              <Popover.Trigger>Open manual popover</Popover.Trigger>
              <Popover.Panel>Inside manual popover</Popover.Panel>
            </Popover.Root>
            <Select.Root>
              <Select.Label>Fruit</Select.Label>
              <Select.Trigger>
                <Select.DisplayValue placeholder="Choose" />
              </Select.Trigger>
              <Select.Popover>
                <Select.Item>
                  <Select.ItemLabel>Apple</Select.ItemLabel>
                </Select.Item>
                <Select.Item>
                  <Select.ItemLabel>Banana</Select.ItemLabel>
                </Select.Item>
              </Select.Popover>
            </Select.Root>
            <Tooltip.Root>
              <Tooltip.Trigger>Help</Tooltip.Trigger>
              <Tooltip.Panel>Help text</Tooltip.Panel>
            </Tooltip.Root>
            <Dropdown.Root>
              <Dropdown.Trigger>Actions</Dropdown.Trigger>
              <Dropdown.Popover>
                <Dropdown.Item>Copy</Dropdown.Item>
                <Dropdown.Item>Paste</Dropdown.Item>
              </Dropdown.Popover>
            </Dropdown.Root>
          </Popover.Panel>
        </Popover.Root>
      </Modal.Panel>
    </Modal.Root>
  );
});
