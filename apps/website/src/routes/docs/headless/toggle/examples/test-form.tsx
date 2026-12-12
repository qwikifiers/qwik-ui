import { component$, sync$, useStyles$ } from '@builder.io/qwik';
import { Toggle } from '@qwik-ui/headless';
import styles from '../snippets/toggle.css?inline';

export default component$(() => {
  useStyles$(styles);

  return (
    <form
      data-testid="form"
      class="toggle-container container-center"
      onSubmit$={sync$((event: SubmitEvent, form: HTMLFormElement) => {
        event.preventDefault();
        form.setAttribute('data-submitted', '');
      })}
    >
      <Toggle class="toggle">Bold</Toggle>
    </form>
  );
});
