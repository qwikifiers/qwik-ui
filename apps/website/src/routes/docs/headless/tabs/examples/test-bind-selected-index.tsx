import { component$, useSignal } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

export default component$(() => {
  const selectedIndex = useSignal<number | undefined>(1);

  return (
    <>
      <Tabs.Root bind:selectedIndex={selectedIndex}>
        <Tabs.List>
          <Tabs.Tab>Maria</Tabs.Tab>
          <Tabs.Tab>Carl</Tabs.Tab>
          <Tabs.Tab>Ida</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel>Maria's panel</Tabs.Panel>
        <Tabs.Panel>Carl's panel</Tabs.Panel>
        <Tabs.Panel>Ida's panel</Tabs.Panel>
      </Tabs.Root>
      <p data-testid="bound-index">bind:selectedIndex is {selectedIndex.value}</p>
      <button type="button" onClick$={() => (selectedIndex.value = 2)}>
        Select Ida
      </button>
    </>
  );
});
