import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Select } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const months = ['January', 'February', 'March'];
  const month = useSignal('');
  const changes = useSignal<string[]>([]);

  return (
    <>
      <Select.Root
        name="month"
        bind:value={month}
        onChange$={(value: string) => {
          changes.value = [...changes.value, value];
        }}
        class="select"
      >
        <Select.Label>Birth month</Select.Label>
        <Select.HiddenNativeSelect
          autoComplete="bday-month"
          onChange$={(_, select) => (month.value = select.value)}
        />
        <Select.Trigger class="select-trigger">
          <Select.DisplayValue placeholder="Select a month" />
        </Select.Trigger>
        <Select.Popover class="select-popover">
          {months.map((name) => (
            <Select.Item key={name}>
              <Select.ItemLabel>{name}</Select.ItemLabel>
            </Select.Item>
          ))}
        </Select.Popover>
      </Select.Root>
      <p data-testid="changes">onChange$: {JSON.stringify(changes.value)}</p>
    </>
  );
});

// internal
import styles from '../snippets/select.css?inline';
