import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Combobox } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const isOpen = useSignal(false);
  const openChanges = useSignal<boolean[]>([]);

  return (
    <>
      <Combobox.Root
        class="combobox-root"
        bind:open={isOpen}
        onOpenChange$={(open: boolean) => {
          openChanges.value = [...openChanges.value, open];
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
      <p data-testid="open">bind:open: {String(isOpen.value)}</p>
      <p data-testid="open-changes">onOpenChange$: {JSON.stringify(openChanges.value)}</p>
    </>
  );
});

// internal
import styles from '../snippets/combobox.css?inline';
