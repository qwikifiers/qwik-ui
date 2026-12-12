import { component$, useSignal } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import { Collapsible } from '@qwik-ui/headless';

export default component$(() => {
  const isClientRendered = useLocation().url.searchParams.has('csr');
  const isRendered = useSignal(!isClientRendered);
  const changes = useSignal<boolean[]>([]);
  const openChanges = useSignal<boolean[]>([]);
  const triggerClicks = useSignal(0);

  return (
    <>
      {isClientRendered && (
        <button onClick$={() => (isRendered.value = true)}>Render Collapsible</button>
      )}
      {isRendered.value && (
        <Collapsible.Root
          onChange$={(open: boolean) => {
            changes.value = [...changes.value, open];
          }}
          onOpenChange$={(open: boolean) => {
            openChanges.value = [...openChanges.value, open];
          }}
        >
          <Collapsible.Trigger onClick$={() => triggerClicks.value++}>
            Trigger
          </Collapsible.Trigger>
          <Collapsible.Content>Content</Collapsible.Content>
        </Collapsible.Root>
      )}
      <p data-testid="changes">onChange$: {JSON.stringify(changes.value)}</p>
      <p data-testid="open-changes">onOpenChange$: {JSON.stringify(openChanges.value)}</p>
      <p data-testid="trigger-clicks">trigger onClick$ calls: {triggerClicks.value}</p>
    </>
  );
});
