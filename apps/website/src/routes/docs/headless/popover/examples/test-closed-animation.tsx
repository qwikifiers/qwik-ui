import { component$, useStyles$ } from '@builder.io/qwik';
import { Popover } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(`
  .test-closed-fade[data-closed] {
    animation: test-closed-fade-out 1s forwards;
  }

  @keyframes test-closed-fade-out {
    from {
      opacity: 1;
      display: block;
    }

    to {
      opacity: 0;
      display: none;
    }
  }
  `);

  return (
    <Popover.Root>
      <Popover.Trigger>Open popover</Popover.Trigger>
      <Popover.Panel class="test-closed-fade">Fading popover</Popover.Panel>
    </Popover.Root>
  );
});
