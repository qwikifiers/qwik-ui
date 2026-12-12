import { component$ } from '@builder.io/qwik';
import { Accordion } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <Accordion.Root multiple>
      {[1, 2, 3].map((num) => (
        <Accordion.Item key={num} open={num === 2}>
          <Accordion.Header>
            <Accordion.Trigger>Trigger {num}</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Inside Content {num}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
});
