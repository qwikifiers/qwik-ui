import { component$ } from '@builder.io/qwik';
import { Popover } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <Popover.Root>
      <Popover.Trigger style={{ width: '240px' }}>Open popover</Popover.Trigger>
      <Popover.Panel>Hi</Popover.Panel>
    </Popover.Root>
  );
});
