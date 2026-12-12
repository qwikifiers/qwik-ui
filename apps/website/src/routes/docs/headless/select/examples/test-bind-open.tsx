import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Select } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const isOpen = useSignal(false);

  return (
    <>
      <button onClick$={() => (isOpen.value = true)}>Open</button>
      <button onClick$={() => (isOpen.value = false)}>Close</button>
      <p data-testid="open">bind:open: {String(isOpen.value)}</p>
      <Select.Root bind:open={isOpen} class="select">
        <Select.Label>Logged in users</Select.Label>
        <Select.Trigger class="select-trigger">
          <Select.DisplayValue placeholder="Select an option" />
        </Select.Trigger>
        <Select.Popover class="select-popover">
          {['Tim', 'Ryan', 'Jim'].map((user) => (
            <Select.Item key={user}>
              <Select.ItemLabel>{user}</Select.ItemLabel>
            </Select.Item>
          ))}
        </Select.Popover>
      </Select.Root>
    </>
  );
});

// internal
import styles from '../snippets/select.css?inline';
