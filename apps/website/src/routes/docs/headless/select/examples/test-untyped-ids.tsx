import { component$ } from '@builder.io/qwik';
import { Select } from '@qwik-ui/headless';

const withId = (id: string): object => ({ id });

export default component$(() => {
  return (
    <Select.Root>
      <Select.Label {...withId('own-label')}>Users</Select.Label>
      <Select.Trigger>
        <Select.DisplayValue {...withId('own-value')} placeholder="Pick one" />
      </Select.Trigger>
      <Select.Description {...withId('own-description')}>
        Who gets the mail
      </Select.Description>
      <Select.ErrorMessage {...withId('own-error')}>Pick a user</Select.ErrorMessage>
      <Select.Popover>
        <Select.Item>
          <Select.ItemLabel>Tim</Select.ItemLabel>
        </Select.Item>
      </Select.Popover>
    </Select.Root>
  );
});
