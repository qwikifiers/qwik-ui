import { component$ } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <Tabs.Root>
      <Tabs.List>
        <Tabs.Tab>Maria</Tabs.Tab>
        <Tabs.Tab>Carl</Tabs.Tab>
        <Tabs.Tab>Ida</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel>Maria's panel</Tabs.Panel>
      <Tabs.Panel selected>Carl's panel</Tabs.Panel>
      <Tabs.Panel>Ida's panel</Tabs.Panel>
    </Tabs.Root>
  );
});
