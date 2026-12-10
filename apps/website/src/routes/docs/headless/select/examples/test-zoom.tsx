import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Select } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  useStyles$(`
    .test-zoom { animation: test-zoom 0.6s ease-in-out infinite alternate; }
    @keyframes test-zoom { from { transform: scale(0.8); } to { transform: scale(1); } }
  `);
  const fruits = useSignal(['Apple', 'Banana', 'Cherry']);

  return (
    <div class="test-zoom">
      <Select.Root
        class="select"
        onOpenChange$={(isOpen) => {
          if (isOpen) setTimeout(() => (fruits.value = [...fruits.value, 'Peach']), 300);
        }}
      >
        <Select.Label>Fruit</Select.Label>
        <Select.Trigger style={{ width: '240px' }}>
          <Select.DisplayValue placeholder="Choose" />
        </Select.Trigger>
        <Select.Popover>
          {fruits.value.map((fruit) => (
            <Select.Item key={fruit}>
              <Select.ItemLabel>{fruit}</Select.ItemLabel>
            </Select.Item>
          ))}
        </Select.Popover>
      </Select.Root>
    </div>
  );
});

// internal
import styles from '../snippets/select.css?inline';
