import { component$ } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <Tabs.Root>
      <Tabs.List>
        <Tabs.Tab>Tab 1</Tabs.Tab>
        <Tabs.Tab>Tab 2</Tabs.Tab>
        <Tabs.Tab selected disabled>
          Tab 3
        </Tabs.Tab>
        <Tabs.Tab disabled>Tab 4</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel>Tab 1 Panel</Tabs.Panel>
      <Tabs.Panel>Tab 2 Panel</Tabs.Panel>
      <Tabs.Panel>Tab 3 Panel</Tabs.Panel>
      <Tabs.Panel>Tab 4 Panel</Tabs.Panel>
    </Tabs.Root>
  );
});
