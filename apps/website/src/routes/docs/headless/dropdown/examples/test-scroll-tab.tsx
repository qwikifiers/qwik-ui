import { component$, useStyles$ } from '@builder.io/qwik';
import { Dropdown } from '@qwik-ui/headless';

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
      <Dropdown.Root>
        <Dropdown.Trigger class="dropdown-trigger">Fruits</Dropdown.Trigger>
        <Dropdown.Popover
          class="dropdown-popover"
          style={{ maxHeight: '120px', overflowY: 'auto' }}
        >
          {fruits.map((fruit) => (
            <Dropdown.Item key={fruit} class="dropdown-item">
              {fruit}
            </Dropdown.Item>
          ))}
        </Dropdown.Popover>
      </Dropdown.Root>
      <input aria-label="Next field" />
    </>
  );
});

// internal
import styles from '../snippets/dropdown.css?inline';
