import { component$ } from '@builder.io/qwik';
import { Popover } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <Popover.Root floating={false}>
      <Popover.Trigger>Open popover</Popover.Trigger>
      <Popover.Panel style={{ inset: 'auto', top: '0', left: '0', margin: '0' }}>
        Popover content
      </Popover.Panel>
    </Popover.Root>
  );
});
