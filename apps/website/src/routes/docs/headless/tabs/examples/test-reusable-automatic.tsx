import { PropsOf, Slot, component$ } from '@builder.io/qwik';
import { Tabs } from '@qwik-ui/headless';

const CustomTabs = (props: PropsOf<typeof Tabs.Root>) => (
  <Tabs.Root
    {...props}
    tabListComponent={CustomTabsList}
    tabComponent={CustomTab}
    tabPanelComponent={CustomTabsPanel}
  />
);

const CustomTabsList = component$<PropsOf<typeof Tabs.List>>(() => {
  return (
    <Tabs.List>
      <Slot />
    </Tabs.List>
  );
});

const CustomTab = component$<PropsOf<typeof Tabs.Tab>>(({ ...props }) => {
  return (
    <Tabs.Tab {...props}>
      <Slot />
    </Tabs.Tab>
  );
});

const CustomTabsPanel = component$<PropsOf<typeof Tabs.Panel>>(({ ...props }) => {
  return (
    <Tabs.Panel {...props}>
      <Slot />
    </Tabs.Panel>
  );
});

export default component$(() => {
  return (
    <CustomTabs behavior="automatic">
      <CustomTabsList>
        <CustomTab>Maria</CustomTab>
        <CustomTab>Carl</CustomTab>
        <CustomTab>Ida</CustomTab>
      </CustomTabsList>
      <CustomTabsPanel>Maria's panel</CustomTabsPanel>
      <CustomTabsPanel>Carl's panel</CustomTabsPanel>
      <CustomTabsPanel>Ida's panel</CustomTabsPanel>
    </CustomTabs>
  );
});
