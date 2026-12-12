import { component$, useStyles$ } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import { Combobox } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const location = useLocation();
  const pending = location.url.searchParams.get('pending');

  return (
    <Combobox.Root
      class="combobox-root"
      onOpenChange$={async () => {
        if (pending === 'open') await new Promise<void>(() => undefined);
      }}
      onInput$={async () => {
        if (pending === 'input') await new Promise<void>(() => undefined);
      }}
      onChange$={async () => {
        if (pending === 'change') await new Promise<void>(() => undefined);
      }}
    >
      <Combobox.Label class="combobox-label">Fruits</Combobox.Label>
      <Combobox.Control class="combobox-control">
        <Combobox.Input class="combobox-input" />
        <Combobox.Trigger class="combobox-trigger">Show fruits</Combobox.Trigger>
      </Combobox.Control>
      <Combobox.Popover class="combobox-popover" gutter={8}>
        {['Apple', 'Banana', 'Cherry'].map((fruit) => (
          <Combobox.Item key={fruit} class="combobox-item">
            <Combobox.ItemLabel>{fruit}</Combobox.ItemLabel>
          </Combobox.Item>
        ))}
      </Combobox.Popover>
    </Combobox.Root>
  );
});

// internal
import styles from '../snippets/combobox.css?inline';
