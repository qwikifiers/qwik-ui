import { component$, useSignal } from '@builder.io/qwik';
import { Popover } from '@qwik-ui/headless';

export default component$(() => {
  const escapes = useSignal(0);

  return (
    <div
      onKeyDown$={(event) => {
        if (event.key === 'Escape') escapes.value++;
      }}
    >
      <p data-testid="escapes">escapes: {escapes.value}</p>
      <input aria-label="Name" />
      <Popover.Root>
        <Popover.Trigger>Open popover</Popover.Trigger>
        <Popover.Panel>Popover content</Popover.Panel>
      </Popover.Root>
    </div>
  );
});
