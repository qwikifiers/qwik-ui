import { $, component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Combobox } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const fruits = useSignal(['Apple', 'Banana']);
  const submitted = useSignal<string>();

  const handleSubmit$ = $((_: SubmitEvent, form: HTMLFormElement) => {
    submitted.value = JSON.stringify(new FormData(form).getAll('fruit'));
  });

  return (
    <form preventdefault:submit onSubmit$={handleSubmit$}>
      <Combobox.Root name="fruit" class="combobox-root">
        <Combobox.Label class="combobox-label">Fruits</Combobox.Label>
        <Combobox.HiddenNativeSelect />
        <Combobox.Control class="combobox-control">
          <Combobox.Input class="combobox-input" />
          <Combobox.Trigger class="combobox-trigger">Show fruits</Combobox.Trigger>
        </Combobox.Control>
        <Combobox.Popover class="combobox-popover" gutter={8}>
          {fruits.value.map((fruit) => (
            <Combobox.Item key={fruit} class="combobox-item">
              <Combobox.ItemLabel>{fruit}</Combobox.ItemLabel>
            </Combobox.Item>
          ))}
        </Combobox.Popover>
      </Combobox.Root>
      <button type="button" onClick$={() => (fruits.value = ['Kiwi', 'Mango'])}>
        Replace
      </button>
      <button type="submit">Submit</button>
      <p data-testid="submitted">{submitted.value}</p>
    </form>
  );
});

// internal
import styles from '../snippets/combobox.css?inline';
