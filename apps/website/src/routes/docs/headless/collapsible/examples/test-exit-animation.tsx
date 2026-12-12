import { component$, useStyles$ } from '@builder.io/qwik';
import { Collapsible } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(`
    .collapsible-slow-exit[data-closed] {
      animation: collapsible-slow-fade-out 60s forwards;
    }

    @keyframes collapsible-slow-fade-out {
      to {
        opacity: 0;
      }
    }
  `);

  return (
    <Collapsible.Root open>
      <Collapsible.Trigger>Trigger</Collapsible.Trigger>
      <Collapsible.Content class="collapsible-slow-exit">Content</Collapsible.Content>
    </Collapsible.Root>
  );
});
