import { component$ } from '@builder.io/qwik';
import { Combobox } from '@qwik-ui/headless';

const withId = (id: string): object => ({ id });

export default component$(() => {
  return (
    <Combobox.Root>
      <Combobox.Label {...withId('own-label')}>Users</Combobox.Label>
      <Combobox.Control>
        <Combobox.Input />
        <Combobox.Trigger>Open</Combobox.Trigger>
      </Combobox.Control>
      <Combobox.Description {...withId('own-description')}>
        Who gets the mail
      </Combobox.Description>
      <Combobox.ErrorMessage {...withId('own-error')}>Pick a user</Combobox.ErrorMessage>
      <Combobox.Popover>
        <Combobox.Item>
          <Combobox.ItemLabel>Tim</Combobox.ItemLabel>
        </Combobox.Item>
      </Combobox.Popover>
    </Combobox.Root>
  );
});
