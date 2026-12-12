import { component$, useSignal } from '@builder.io/qwik';
import { Collapsible } from '@qwik-ui/headless';

export default component$(() => {
  const isDisabled = useSignal(false);

  return (
    <>
      <button onClick$={() => (isDisabled.value = true)}>Disable</button>
      <Collapsible.Root disabled={isDisabled.value}>
        <Collapsible.Trigger>Trigger</Collapsible.Trigger>
        <Collapsible.Content>Content</Collapsible.Content>
      </Collapsible.Root>
    </>
  );
});
