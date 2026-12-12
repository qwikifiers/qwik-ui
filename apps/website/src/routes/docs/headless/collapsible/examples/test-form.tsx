import { component$, sync$ } from '@builder.io/qwik';
import { Collapsible } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <form
      data-testid="form"
      onSubmit$={sync$((event: SubmitEvent, form: HTMLFormElement) => {
        event.preventDefault();
        form.setAttribute('data-submitted', '');
      })}
    >
      <Collapsible.Root>
        <Collapsible.Trigger>Trigger</Collapsible.Trigger>
        <Collapsible.Content>Content</Collapsible.Content>
      </Collapsible.Root>
    </form>
  );
});
