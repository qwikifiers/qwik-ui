import { component$, useStyles$ } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import { Select } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(`
    .list-width-trigger { width: 300px; padding: 4px 8px; border: 1px solid; text-align: left; }
    .list-width-list { padding: 4px 8px; border: 1px solid; background: white; }
    .narrow-list { min-width: 0; }
  `);
  const params = useLocation().url.searchParams;
  const users =
    params.get('options') === 'long'
      ? ['Timothy Montgomery-Wellington the Third', 'Ryan']
      : ['Tim', 'Ryan'];
  const listClass =
    params.get('min-width') === '0' ? 'list-width-list narrow-list' : 'list-width-list';

  return (
    <Select.Root>
      <Select.Label>Logged in users</Select.Label>
      <Select.Trigger class="list-width-trigger">
        <Select.DisplayValue placeholder="Select an option" />
      </Select.Trigger>
      <Select.Popover
        class={listClass}
        floating={params.get('floating') === 'false' ? false : undefined}
      >
        {users.map((user) => (
          <Select.Item key={user}>
            <Select.ItemLabel>{user}</Select.ItemLabel>
          </Select.Item>
        ))}
      </Select.Popover>
    </Select.Root>
  );
});
