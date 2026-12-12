import { component$, useSignal } from '@builder.io/qwik';
import { Popover } from '@qwik-ui/headless';

export default component$(() => {
  const anchorRef = useSignal<HTMLElement | undefined>();

  return (
    <Popover.Root bind:anchor={anchorRef}>
      <div style={{ display: 'flex', gap: '200px' }}>
        <Popover.Trigger>Open popover</Popover.Trigger>
        <span ref={anchorRef}>Anchor</span>
      </div>
      <Popover.Panel>Popover content</Popover.Panel>
    </Popover.Root>
  );
});
