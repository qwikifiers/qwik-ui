import { component$, useSignal } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

export default component$(() => {
  const selectedTabId = useSignal('carl');

  return (
    <>
      <Tabs.Root selectedTabId={selectedTabId.value}>
        <Tabs.List>
          <Tabs.Tab key="maria">Maria</Tabs.Tab>
          <Tabs.Tab key="carl">Carl</Tabs.Tab>
          <Tabs.Tab key="ida">Ida</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel>Maria's panel</Tabs.Panel>
        <Tabs.Panel>Carl's panel</Tabs.Panel>
        <Tabs.Panel>Ida's panel</Tabs.Panel>
      </Tabs.Root>
      <button type="button" onClick$={() => (selectedTabId.value = 'ida')}>
        Select Ida
      </button>
    </>
  );
});
