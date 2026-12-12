import { component$, useStyles$ } from '@builder.io/qwik';
import { Tooltip } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(`
    .tooltip-fade-out {
      animation: tooltip-fade-out 1s forwards;
    }

    .tooltip-fade-out:popover-open {
      animation: none;
    }

    @keyframes tooltip-fade-out {
      from {
        opacity: 1;
        display: block;
      }
      to {
        opacity: 0;
        display: none;
      }
    }`);

  return (
    <Tooltip.Root>
      <Tooltip.Trigger>Hover or Focus me</Tooltip.Trigger>
      <Tooltip.Panel class="tooltip-fade-out">Fading tooltip</Tooltip.Panel>
    </Tooltip.Root>
  );
});
