import { component$ } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <>
      <button type="button">Before the tabs</button>
      <Tabs.Root>
        <Tabs.List>
          <Tabs.Tab>Maria</Tabs.Tab>
          <Tabs.Tab selected>Carl</Tabs.Tab>
          <Tabs.Tab>Ida</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel>Maria's panel</Tabs.Panel>
        <Tabs.Panel>Carl's panel</Tabs.Panel>
        <Tabs.Panel>Ida's panel</Tabs.Panel>
      </Tabs.Root>
    </>
  );
});
