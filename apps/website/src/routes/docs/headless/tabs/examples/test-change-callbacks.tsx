import { component$, useSignal } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

export default component$(() => {
  const indexCalls = useSignal<number[]>([]);
  const tabIdCalls = useSignal<string[]>([]);

  return (
    <>
      <Tabs.Root
        onSelectedIndexChange$={(index: number) => {
          indexCalls.value = [...indexCalls.value, index];
        }}
        onSelectedTabIdChange$={(tabId: string) => {
          tabIdCalls.value = [...tabIdCalls.value, tabId];
        }}
      >
        <Tabs.List>
          <Tabs.Tab tabId="maria">Maria</Tabs.Tab>
          <Tabs.Tab tabId="carl">Carl</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel tabId="maria">Maria's panel</Tabs.Panel>
        <Tabs.Panel tabId="carl">Carl's panel</Tabs.Panel>
      </Tabs.Root>
      <p data-testid="index-calls">
        onSelectedIndexChange$ calls: {JSON.stringify(indexCalls.value)}
      </p>
      <p data-testid="tab-id-calls">
        onSelectedTabIdChange$ calls: {JSON.stringify(tabIdCalls.value)}
      </p>
    </>
  );
});
