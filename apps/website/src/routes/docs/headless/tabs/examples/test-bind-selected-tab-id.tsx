import { component$, useSignal } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

export default component$(() => {
  const selectedTabId = useSignal<string | undefined>('carl');

  return (
    <>
      <Tabs.Root bind:selectedTabId={selectedTabId}>
        <Tabs.List>
          <Tabs.Tab tabId="maria">Maria</Tabs.Tab>
          <Tabs.Tab tabId="carl">Carl</Tabs.Tab>
          <Tabs.Tab tabId="ida">Ida</Tabs.Tab>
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
