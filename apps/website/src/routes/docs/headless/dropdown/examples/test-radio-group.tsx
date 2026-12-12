import { component$, useSignal } from '@builder.io/qwik';
import { Dropdown } from '@qwik-ui/headless';

export default component$(() => {
  const branch = useSignal('main');
  const branchChanges = useSignal<string[]>([]);

  return (
    <>
      <button onClick$={() => (branch.value = 'develop')}>Pick develop</button>
      <Dropdown.Root>
        <Dropdown.Trigger>Branch</Dropdown.Trigger>
        <Dropdown.Popover>
          <Dropdown.RadioGroup
            bind:value={branch}
            onChange$={(value: string) => {
              branchChanges.value = [...branchChanges.value, value];
            }}
          >
            <Dropdown.RadioItem value="main">main</Dropdown.RadioItem>
            <Dropdown.RadioItem value="develop">develop</Dropdown.RadioItem>
          </Dropdown.RadioGroup>
          <Dropdown.Separator />
          <Dropdown.RadioGroup value="small" disabled>
            <Dropdown.RadioItem value="small">Small</Dropdown.RadioItem>
            <Dropdown.RadioItem value="large">Large</Dropdown.RadioItem>
          </Dropdown.RadioGroup>
        </Dropdown.Popover>
      </Dropdown.Root>
      <p data-testid="value">bind:value: {JSON.stringify(branch.value)}</p>
      <p data-testid="changes">onChange$ calls: {JSON.stringify(branchChanges.value)}</p>
    </>
  );
});
