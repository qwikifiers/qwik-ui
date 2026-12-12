import { component$, useSignal } from '@builder.io/qwik';
import { Dropdown } from '@qwik-ui/headless';

export default component$(() => {
  const showGitLog = useSignal(false);
  const historyChanges = useSignal<boolean[]>([]);

  return (
    <>
      <button onClick$={() => (showGitLog.value = true)}>Check Show Git Log</button>
      <Dropdown.Root>
        <Dropdown.Trigger>View</Dropdown.Trigger>
        <Dropdown.Popover>
          <Dropdown.CheckboxItem bind:checked={showGitLog}>
            Show Git Log
          </Dropdown.CheckboxItem>
          <Dropdown.CheckboxItem
            onChange$={(checked: boolean) => {
              historyChanges.value = [...historyChanges.value, checked];
            }}
          >
            Show History
          </Dropdown.CheckboxItem>
        </Dropdown.Popover>
      </Dropdown.Root>
      <p data-testid="checked">bind:checked: {JSON.stringify(showGitLog.value)}</p>
      <p data-testid="changes">onChange$ calls: {JSON.stringify(historyChanges.value)}</p>
    </>
  );
});
