import { component$, useSignal } from '@builder.io/qwik';
import { Select } from '@qwik-ui/headless';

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
        <Select.Root required={isRequired.value} name={name.value}>
          <Select.Label>Users</Select.Label>
          <Select.HiddenNativeSelect />
          <Select.Trigger>
            <Select.DisplayValue placeholder="Choose" />
          </Select.Trigger>
          <Select.Popover>
            {['Tim', 'Ryan'].map((user) => (
              <Select.Item key={user}>
                <Select.ItemLabel>{user}</Select.ItemLabel>
              </Select.Item>
            ))}
          </Select.Popover>
        </Select.Root>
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
