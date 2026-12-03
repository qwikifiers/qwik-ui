import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Combobox } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const isInvalid = useSignal(false);
  const fruits = ['Apple', 'Banana'];

  return (
    <>
      <Combobox.Root class="combobox-root" invalid>
        <Combobox.Label class="combobox-label">Invalid from the start</Combobox.Label>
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
      <Combobox.Root class="combobox-root" invalid={isInvalid.value}>
        <Combobox.Label class="combobox-label">Invalid later</Combobox.Label>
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
      <button onClick$={() => (isInvalid.value = true)}>Mark invalid</button>
    </>
  );
});

// internal
import styles from '../snippets/combobox.css?inline';
