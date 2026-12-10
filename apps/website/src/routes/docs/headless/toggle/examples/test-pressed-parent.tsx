import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Toggle } from '@qwik-ui/headless';
import styles from '../snippets/toggle.css?inline';

export default component$(() => {
  useStyles$(styles);
  const isOn = useSignal(false);
  const changes = useSignal<boolean[]>([]);

  return (
    <div class="toggle-container container-center">
      <Toggle
        pressed={isOn.value}
        onPressedChange$={(pressed) => {
          changes.value = [...changes.value, pressed];
          isOn.value = pressed;
        }}
        class="toggle"
      >
        Bold
      </Toggle>
      <button onClick$={() => (isOn.value = true)}>Turn on</button>
      <p data-testid="changes">onPressedChange$: {JSON.stringify(changes.value)}</p>
    </div>
  );
});
