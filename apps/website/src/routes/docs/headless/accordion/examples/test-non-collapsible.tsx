import { component$, useSignal } from '@builder.io/qwik';
import { Accordion } from '@qwik-ui/headless';

export default component$(() => {
  const clicks = useSignal(0);

  return (
    <>
      <Accordion.Root
        collapsible={false}
        onClick$={() => {
          clicks.value++;
        }}
      >
        {[1, 2, 3].map((num) => (
          <Accordion.Item key={num}>
            <Accordion.Header>
              <Accordion.Trigger>Trigger {num}</Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content>Inside Content {num}</Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <p data-testid="clicks">Clicks: {clicks.value}</p>
    </>
  );
});
