import { $, component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import { Select } from '@qwik-ui/headless';

const FRUITS = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
];

export default component$(() => {
  useStyles$(styles);
  const isMultiple = useLocation().url.searchParams.has('multiple');
  const options = useSignal(FRUITS);
  const fruit = useSignal('cherry');
  const fruits = useSignal(['banana', 'cherry']);
  const changes = useSignal<(string | string[])[]>([]);
  const submitted = useSignal<string>();

  const handleSubmit$ = $((_: SubmitEvent, form: HTMLFormElement) => {
    submitted.value = JSON.stringify(new FormData(form).getAll('fruit'));
  });

  const items = options.value.map((option) => (
    <Select.Item key={option.value} value={option.value}>
      <Select.ItemLabel>{option.label}</Select.ItemLabel>
    </Select.Item>
  ));

  return (
    <form preventdefault:submit onSubmit$={handleSubmit$}>
      {isMultiple ? (
        <Select.Root
          multiple
          name="fruit"
          bind:value={fruits}
          onChange$={(value: string[]) => {
            changes.value = [...changes.value, value];
          }}
          class="select"
        >
          <Select.Label>Fruits</Select.Label>
          <Select.HiddenNativeSelect />
          <Select.Trigger class="select-trigger">
            <Select.DisplayValue placeholder="Choose" />
          </Select.Trigger>
          <Select.Popover class="select-popover">{items}</Select.Popover>
        </Select.Root>
      ) : (
        <Select.Root
          name="fruit"
          bind:value={fruit}
          onChange$={(value: string) => {
            changes.value = [...changes.value, value];
          }}
          class="select"
        >
          <Select.Label>Fruit</Select.Label>
          <Select.HiddenNativeSelect />
          <Select.Trigger class="select-trigger">
            <Select.DisplayValue placeholder="Choose" />
          </Select.Trigger>
          <Select.Popover class="select-popover">{items}</Select.Popover>
        </Select.Root>
      )}
      <p data-testid="value">
        bind:value: {JSON.stringify(isMultiple ? fruits.value : fruit.value)}
      </p>
      <p data-testid="changes">onChange$: {JSON.stringify(changes.value)}</p>
      <button type="button" onClick$={() => (options.value = [...FRUITS].reverse())}>
        Reverse
      </button>
      <button
        type="button"
        onClick$={() =>
          (options.value = FRUITS.filter((option) => option.value !== 'cherry'))
        }
      >
        Remove Cherry
      </button>
      <button
        type="button"
        onClick$={() => (options.value = [...FRUITS, { value: 'peach', label: 'Peach' }])}
      >
        Add Peach
      </button>
      <button
        type="button"
        onClick$={() =>
          (options.value = FRUITS.map((option) => ({
            ...option,
            label: option.label.toUpperCase(),
          })))
        }
      >
        Uppercase
      </button>
      <button type="submit">Submit</button>
      <p data-testid="submitted">{submitted.value}</p>
    </form>
  );
});

// internal
import styles from '../snippets/select.css?inline';
