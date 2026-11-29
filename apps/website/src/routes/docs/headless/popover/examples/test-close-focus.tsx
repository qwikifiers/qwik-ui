import { component$ } from '@builder.io/qwik';
import { Popover } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <>
      <label>
        Name
        <input id="name" />
      </label>
      <Popover.Root>
        <Popover.Trigger>Open popover</Popover.Trigger>
        <Popover.Panel>
          <Popover.Close onClick$={() => document.getElementById('name')?.focus()}>
            Close
          </Popover.Close>
        </Popover.Panel>
      </Popover.Root>
    </>
  );
});
