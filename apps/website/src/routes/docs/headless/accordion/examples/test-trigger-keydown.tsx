import { component$, useSignal } from '@builder.io/qwik';
import { Accordion } from '@qwik-ui/headless';

export default component$(() => {
  const lastKey = useSignal('none');

  return (
    <>
      <Accordion.Root>
        {[1, 2, 3].map((num) => (
          <Accordion.Item key={num}>
            <Accordion.Header>
              <Accordion.Trigger
                onKeyDown$={(event) => {
                  lastKey.value = event.key;
                }}
              >
                Trigger {num}
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content>Inside Content {num}</Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <p data-testid="last-key">Last key: {lastKey.value}</p>
    </>
  );
});
