import { component$, useSignal } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

export default component$(() => {
  const carlClicks = useSignal(0);

  return (
    <>
      <Tabs.Root>
        <Tabs.List>
          <Tabs.Tab selectedClassName="is-selected">Maria</Tabs.Tab>
          <Tabs.Tab selectedClassName="is-selected" onClick$={() => carlClicks.value++}>
            Carl
          </Tabs.Tab>
          <Tabs.Tab selectedClassName="is-selected">Ida</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel>Maria's panel</Tabs.Panel>
        <Tabs.Panel>Carl's panel</Tabs.Panel>
        <Tabs.Panel>Ida's panel</Tabs.Panel>
      </Tabs.Root>
      <p data-testid="carl-clicks">Carl's onClick$ calls: {carlClicks.value}</p>
    </>
  );
});
