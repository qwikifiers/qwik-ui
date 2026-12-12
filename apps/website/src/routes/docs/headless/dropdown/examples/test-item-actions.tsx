import { component$, useSignal } from '@builder.io/qwik';
import { Dropdown } from '@qwik-ui/headless';

export default component$(() => {
  const clicks = useSignal<string[]>([]);

  return (
    <>
      <Dropdown.Root>
        <Dropdown.Trigger>Actions</Dropdown.Trigger>
        <Dropdown.Popover>
          <Dropdown.Item onClick$={() => (clicks.value = [...clicks.value, 'Edit'])}>
            Edit
          </Dropdown.Item>
          <Dropdown.Item
            disabled
            onClick$={() => (clicks.value = [...clicks.value, 'Archive'])}
          >
            Archive
          </Dropdown.Item>
          <Dropdown.Item
            closeOnSelect={false}
            onClick$={() => (clicks.value = [...clicks.value, 'Duplicate'])}
          >
            Duplicate
          </Dropdown.Item>
        </Dropdown.Popover>
      </Dropdown.Root>
      <p data-testid="clicks">onClick$ calls: {JSON.stringify(clicks.value)}</p>
    </>
  );
});
