import { component$, useStyles$ } from '@builder.io/qwik';
import { Combobox } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(`
    .list-width-control { display: flex; width: 300px; }
    .list-width-list { background: white; border: 1px solid; }
  `);

  return (
    <Combobox.Root>
      <Combobox.Label>Fruits</Combobox.Label>
      <Combobox.Control class="list-width-control">
        <Combobox.Input />
        <Combobox.Trigger>Show fruits</Combobox.Trigger>
      </Combobox.Control>
      <Combobox.Popover class="list-width-list">
        {['Apple', 'Kiwi'].map((fruit) => (
          <Combobox.Item key={fruit}>
            <Combobox.ItemLabel>{fruit}</Combobox.ItemLabel>
          </Combobox.Item>
        ))}
      </Combobox.Popover>
    </Combobox.Root>
  );
});
