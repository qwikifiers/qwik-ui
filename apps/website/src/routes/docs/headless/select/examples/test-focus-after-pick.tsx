import { component$, useStyles$ } from '@builder.io/qwik';
import { Select } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);

  return (
    <>
      <Select.Root
        class="select"
        onChange$={() => document.getElementById('next-field')?.focus()}
      >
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
      <label>
        Next field
        <input id="next-field" />
      </label>
    </>
  );
});

// internal
import styles from '../snippets/select.css?inline';
