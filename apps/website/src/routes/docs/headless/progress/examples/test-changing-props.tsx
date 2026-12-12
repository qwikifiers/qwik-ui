import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Progress } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);

  const value = useSignal(30);
  const max = useSignal(100);

  return (
    <>
      <Progress.Root value={value.value} max={max.value} class="progress">
        <Progress.Indicator class="progress-indicator" />
      </Progress.Root>
      <button onClick$={() => (value.value = 70)}>Set the value to 70</button>
      <button onClick$={() => (max.value = 120)}>Set the max to 120</button>
    </>
  );
});

// internal
import styles from '../snippets/progress.css?inline';
