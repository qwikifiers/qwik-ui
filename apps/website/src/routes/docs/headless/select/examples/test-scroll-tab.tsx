import { component$, useStyles$ } from '@builder.io/qwik';
import { Select } from '@qwik-ui/headless';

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
      <Select.Root class="select">
        <Select.Label>Fruit</Select.Label>
        <Select.Trigger class="select-trigger">
          <Select.DisplayValue placeholder="Choose" />
        </Select.Trigger>
        <Select.Popover
          class="select-popover"
          style={{ maxHeight: '120px', overflowY: 'auto' }}
        >
          {fruits.map((fruit) => (
            <Select.Item key={fruit}>
              <Select.ItemLabel>{fruit}</Select.ItemLabel>
            </Select.Item>
          ))}
        </Select.Popover>
      </Select.Root>
      <input aria-label="Next field" />
    </>
  );
});

// internal
import styles from '../snippets/select.css?inline';
