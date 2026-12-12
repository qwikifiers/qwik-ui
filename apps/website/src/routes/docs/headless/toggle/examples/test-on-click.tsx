import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Toggle } from '@qwik-ui/headless';
import styles from '../snippets/toggle.css?inline';

export default component$(() => {
  useStyles$(styles);
  const isPressed = useSignal(false);
  const seen = useSignal<boolean[]>([]);

  return (
    <div class="toggle-container container-center">
      <Toggle
        bind:pressed={isPressed}
        onClick$={() => {
          seen.value = [...seen.value, isPressed.value];
        }}
        class="toggle"
      >
        Bold
      </Toggle>
      <p data-testid="on-click">
        onClick$ saw bind:pressed: {JSON.stringify(seen.value)}
      </p>
    </div>
  );
});
