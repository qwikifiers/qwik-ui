import { component$, sync$ } from '@builder.io/qwik';
import { Tooltip } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <form
      onSubmit$={sync$((event: SubmitEvent, form: HTMLFormElement) => {
        event.preventDefault();
        form.setAttribute('data-submitted', '');
      })}
    >
      <label>
        Email
        <input name="email" />
      </label>
      <Tooltip.Root>
        <Tooltip.Trigger>Why we ask</Tooltip.Trigger>
        <Tooltip.Panel>We only use it to send your receipt</Tooltip.Panel>
      </Tooltip.Root>
    </form>
  );
});
