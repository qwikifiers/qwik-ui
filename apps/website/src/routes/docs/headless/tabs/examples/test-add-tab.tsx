import { component$, useStore } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

export default component$(() => {
  const store = useStore({ composers: ['Maria', 'Carl', 'Ida'] });

  return (
    <>
      <button type="button" onClick$={() => store.composers.unshift('Anna')}>
        Add a tab before
      </button>
      <Tabs.Root>
        <Tabs.List>
          {store.composers.map((composer) => (
            <Tabs.Tab key={composer}>{composer}</Tabs.Tab>
          ))}
        </Tabs.List>
        {store.composers.map((composer) => (
          <Tabs.Panel key={composer}>{composer}'s panel</Tabs.Panel>
        ))}
      </Tabs.Root>
    </>
  );
});
