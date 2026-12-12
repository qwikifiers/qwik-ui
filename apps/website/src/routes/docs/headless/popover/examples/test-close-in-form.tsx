import { component$, useSignal } from '@builder.io/qwik';
import { Popover } from '@qwik-ui/headless';

export default component$(() => {
  const submits = useSignal(0);

  return (
    <>
      <p data-testid="submits">form submits: {submits.value}</p>
      <Popover.Root>
        <Popover.Trigger>Open popover</Popover.Trigger>
        <Popover.Panel>
          <form preventdefault:submit onSubmit$={() => submits.value++}>
            <input aria-label="Name" />
            <Popover.Close>Cancel</Popover.Close>
          </form>
        </Popover.Panel>
      </Popover.Root>
    </>
  );
});
