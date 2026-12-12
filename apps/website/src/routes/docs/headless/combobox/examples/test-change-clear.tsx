import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import { Combobox } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const isMultiple = useLocation().url.searchParams.has('multiple');
  const changes = useSignal<(string | string[])[]>([]);
  const fruits = ['Apple', 'Banana'];

  return (
    <>
      {isMultiple ? (
        <Combobox.Root
          multiple
          class="combobox-root"
          onChange$={(value: string[]) => {
            changes.value = [...changes.value, value];
          }}
        >
          <Combobox.Label class="combobox-label">Fruits</Combobox.Label>
          <Combobox.Control class="combobox-control">
            <Combobox.Input class="combobox-input" />
            <Combobox.Trigger class="combobox-trigger">Show fruits</Combobox.Trigger>
          </Combobox.Control>
          <Combobox.Popover class="combobox-popover" gutter={8}>
            {fruits.map((fruit) => (
              <Combobox.Item key={fruit} class="combobox-item">
                <Combobox.ItemLabel>{fruit}</Combobox.ItemLabel>
              </Combobox.Item>
            ))}
          </Combobox.Popover>
        </Combobox.Root>
      ) : (
        <Combobox.Root
          class="combobox-root"
          onChange$={(value: string) => {
            changes.value = [...changes.value, value];
          }}
        >
          <Combobox.Label class="combobox-label">Fruits</Combobox.Label>
          <Combobox.Control class="combobox-control">
            <Combobox.Input class="combobox-input" />
            <Combobox.Trigger class="combobox-trigger">Show fruits</Combobox.Trigger>
          </Combobox.Control>
          <Combobox.Popover class="combobox-popover" gutter={8}>
            {fruits.map((fruit) => (
              <Combobox.Item key={fruit} class="combobox-item">
                <Combobox.ItemLabel>{fruit}</Combobox.ItemLabel>
              </Combobox.Item>
            ))}
          </Combobox.Popover>
        </Combobox.Root>
      )}
      <p data-testid="changes">onChange$: {JSON.stringify(changes.value)}</p>
    </>
  );
});

// internal
import styles from '../snippets/combobox.css?inline';
