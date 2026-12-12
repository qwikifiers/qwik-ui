import { component$ } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

const Biography = (props: { name: string }) => <p>{props.name}'s biography</p>;

export default component$(() => {
  return (
    <Tabs.Root>
      <Tabs.List>
        <Tabs.Tab>Maria</Tabs.Tab>
        <Tabs.Tab>Carl</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel>
        <Biography name="Maria" />
      </Tabs.Panel>
      <Tabs.Panel>
        <Biography name="Carl" />
      </Tabs.Panel>
    </Tabs.Root>
  );
});
