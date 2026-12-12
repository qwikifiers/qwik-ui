import { component$ } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <div data-testid="scroll-area" style={{ height: '200px', overflowY: 'auto' }}>
      <div style={{ height: '100px' }} />
      <Tabs.Root>
        <Tabs.List>
          <Tabs.Tab>Maria</Tabs.Tab>
          <Tabs.Tab>Carl</Tabs.Tab>
          <Tabs.Tab>Ida</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel>Maria's panel</Tabs.Panel>
        <Tabs.Panel>Carl's panel</Tabs.Panel>
        <Tabs.Panel>Ida's panel</Tabs.Panel>
      </Tabs.Root>
      <div style={{ height: '1000px' }} />
    </div>
  );
});
