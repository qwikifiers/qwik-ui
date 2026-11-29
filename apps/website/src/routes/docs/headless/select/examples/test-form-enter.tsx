import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import { Select } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const location = useLocation();
  const triggerType =
    location.url.searchParams.get('trigger-type') === 'submit' ? 'submit' : undefined;
  const submits = useSignal(0);

  return (
    <form preventdefault:submit onSubmit$={() => submits.value++}>
      <label>
        Name
        <input name="name" />
      </label>
      <Select.Root class="select">
        <Select.Label>Logged in users</Select.Label>
        <Select.Trigger class="select-trigger" type={triggerType}>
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
      <button type="submit">Submit</button>
      <p data-testid="submits">submits: {submits.value}</p>
    </form>
  );
});

// internal
import styles from '../snippets/select.css?inline';
