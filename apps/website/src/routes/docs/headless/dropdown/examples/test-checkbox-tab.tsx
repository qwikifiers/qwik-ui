import { component$ } from '@builder.io/qwik';
import { Dropdown } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <>
      <Dropdown.Root>
        <Dropdown.Trigger>View</Dropdown.Trigger>
        <Dropdown.Popover>
          <Dropdown.Item>Refresh</Dropdown.Item>
          <Dropdown.CheckboxItem>Show Git Log</Dropdown.CheckboxItem>
          <Dropdown.RadioGroup value="main">
            <Dropdown.RadioItem value="main">main</Dropdown.RadioItem>
            <Dropdown.RadioItem value="develop">develop</Dropdown.RadioItem>
          </Dropdown.RadioGroup>
        </Dropdown.Popover>
      </Dropdown.Root>
      <input aria-label="Next field" />
    </>
  );
});
