import { component$, useStyles$ } from '@builder.io/qwik';
import { Combobox } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const fruits = [
    'Apple',
    'Apricot',
    'Banana',
    'Bilberry',
    'Blackberry',
    'Cherry',
    'Coconut',
    'Grape',
    'Lemon',
    'Lime',
    'Mango',
    'Orange',
    'Peach',
    'Pear',
    'Plum',
  ];

  return (
    <>
      <Combobox.Root class="combobox-root">
        <Combobox.Label class="combobox-label">Fruit</Combobox.Label>
        <Combobox.Control class="combobox-control">
          <Combobox.Input class="combobox-input" />
          <Combobox.Trigger class="combobox-trigger">Open</Combobox.Trigger>
        </Combobox.Control>
        <Combobox.Popover
          class="combobox-popover"
          style={{ maxHeight: '120px', overflowY: 'auto' }}
        >
          {fruits.map((fruit) => (
            <Combobox.Item key={fruit} class="combobox-item">
              <Combobox.ItemLabel>{fruit}</Combobox.ItemLabel>
            </Combobox.Item>
          ))}
        </Combobox.Popover>
      </Combobox.Root>
      <input aria-label="Next field" />
    </>
  );
});

// internal
import styles from '../snippets/combobox.css?inline';
