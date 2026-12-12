import { component$, useSignal } from '@builder.io/qwik';
import { Accordion } from '@qwik-ui/headless';

export default component$(() => {
  const openItem = useSignal<string | null>('item-2');

  return (
    <>
      <Accordion.Root bind:value={openItem}>
        {[1, 2, 3].map((num) => (
          <Accordion.Item value={`item-${num}`} key={num}>
            <Accordion.Header>
              <Accordion.Trigger>Trigger {num}</Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content>Inside Content {num}</Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <p data-testid="open-item">Open item: {openItem.value ?? 'none'}</p>
    </>
  );
});
