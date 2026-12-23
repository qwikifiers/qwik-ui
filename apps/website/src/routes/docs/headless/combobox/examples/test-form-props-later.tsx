import { component$, useSignal } from '@builder.io/qwik';
import { Combobox } from '@qwik-ui/headless';

export default component$(() => {
  const isRequired = useSignal(true);
  const name = useSignal('user');
  const submitted = useSignal('nothing');

  return (
    <>
      <form
        preventdefault:submit
        onSubmit$={(_, form) => {
          submitted.value = new URLSearchParams(
            new FormData(form) as unknown as Record<string, string>,
          ).toString();
        }}
      >
        <Combobox.Root required={isRequired.value} name={name.value}>
          <Combobox.Label>Users</Combobox.Label>
          <Combobox.HiddenNativeSelect />
          <Combobox.Control>
            <Combobox.Input />
            <Combobox.Trigger>Open</Combobox.Trigger>
          </Combobox.Control>
          <Combobox.Popover>
            {['Tim', 'Ryan'].map((user) => (
              <Combobox.Item key={user}>
                <Combobox.ItemLabel>{user}</Combobox.ItemLabel>
              </Combobox.Item>
            ))}
          </Combobox.Popover>
        </Combobox.Root>
        <button>Submit</button>
      </form>
      <button onClick$={() => (isRequired.value = !isRequired.value)}>
        Toggle required
      </button>
      <button onClick$={() => (name.value = 'owner')}>Rename</button>
      <p data-testid="submitted">submitted: {submitted.value}</p>
    </>
  );
});
