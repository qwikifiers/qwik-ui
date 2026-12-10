import { component$, useSignal } from '@builder.io/qwik';
import { Popover } from '@qwik-ui/headless';

export default component$(() => {
  const hasOpened = useSignal(false);

  return (
    <Popover.Root elementResize={false}>
      <Popover.Trigger
        onClick$={() => {
          setTimeout(() => (hasOpened.value = true), 300);
        }}
      >
        Open popover
      </Popover.Trigger>
      <Popover.Panel data-has-opened={hasOpened.value ? '' : undefined}>
        Popover content
      </Popover.Panel>
    </Popover.Root>
  );
});
