import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Toggle } from '@qwik-ui/headless';
import styles from '../snippets/toggle.css?inline';

export default component$(() => {
  useStyles$(styles);
  const isDisabled = useSignal(true);

  return (
    <div class="toggle-container container-center">
      <Toggle disabled={isDisabled.value} class="toggle">
        Bold
      </Toggle>
      <button onClick$={() => (isDisabled.value = false)}>Enable</button>
    </div>
  );
});
