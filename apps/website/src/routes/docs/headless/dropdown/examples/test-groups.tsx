import { component$ } from '@builder.io/qwik';
import { Dropdown } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <Dropdown.Root>
      <Dropdown.Trigger>Actions</Dropdown.Trigger>
      <Dropdown.Popover>
        <Dropdown.Group>
          <Dropdown.GroupLabel>Edit</Dropdown.GroupLabel>
          <Dropdown.Item>Copy</Dropdown.Item>
        </Dropdown.Group>
        <Dropdown.Group>
          <Dropdown.GroupLabel>Share</Dropdown.GroupLabel>
          <Dropdown.Item>Send a link</Dropdown.Item>
        </Dropdown.Group>
      </Dropdown.Popover>
    </Dropdown.Root>
  );
});
