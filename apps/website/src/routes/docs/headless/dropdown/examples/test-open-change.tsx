import { component$, useSignal } from '@builder.io/qwik';
import { Dropdown } from '@qwik-ui/headless';

export default component$(() => {
  const isOpen = useSignal(false);
  const openChanges = useSignal<boolean[]>([]);

  return (
    <>
      <button onClick$={() => (isOpen.value = true)}>Open menu</button>
      <button onClick$={() => (isOpen.value = false)}>Close menu</button>
      <Dropdown.Root
        bind:open={isOpen}
        onOpenChange$={(open: boolean) => {
          openChanges.value = [...openChanges.value, open];
        }}
      >
        <Dropdown.Trigger>Actions</Dropdown.Trigger>
        <Dropdown.Popover>
          <Dropdown.Item>Edit</Dropdown.Item>
          <Dropdown.Item>Delete</Dropdown.Item>
        </Dropdown.Popover>
      </Dropdown.Root>
      <p data-testid="open">bind:open: {JSON.stringify(isOpen.value)}</p>
      <p data-testid="open-changes">
        onOpenChange$ calls: {JSON.stringify(openChanges.value)}
      </p>
    </>
  );
});
