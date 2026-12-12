import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Select } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const users = ['Tim', 'Ryan', 'Jim'];
  const selected = useSignal<string[]>(['Tim']);
  const changes = useSignal<string[][]>([]);

  return (
    <>
      <Select.Root
        multiple
        bind:value={selected}
        onChange$={(value: string[]) => {
          changes.value = [...changes.value, value];
        }}
        class="select"
      >
        <Select.Label>Logged in users</Select.Label>
        <Select.Trigger class="select-trigger">
          <Select.DisplayValue>
            {selected.value.length > 0 ? selected.value.join(', ') : 'Select users'}
          </Select.DisplayValue>
        </Select.Trigger>
        <Select.Popover class="select-popover">
          {users.map((user) => (
            <Select.Item key={user}>
              <Select.ItemLabel>{user}</Select.ItemLabel>
            </Select.Item>
          ))}
        </Select.Popover>
      </Select.Root>
      <p data-testid="value">bind:value: {JSON.stringify(selected.value)}</p>
      <p data-testid="changes">onChange$: {JSON.stringify(changes.value)}</p>
    </>
  );
});

// internal
import styles from '../snippets/select.css?inline';
