import { component$ } from '@builder.io/qwik';
import { Tooltip } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <>
      <Tooltip.Root>
        <Tooltip.Trigger>Hover or Focus me</Tooltip.Trigger>
        <Tooltip.Panel>Tooltip content here</Tooltip.Panel>
      </Tooltip.Root>
      <button>Next</button>
    </>
  );
});
