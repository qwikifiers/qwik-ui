import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import { Progress } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);

  const progressSig = useSignal<number | null>(30);

  return (
    <>
      <Progress.Root bind:value={progressSig} class="progress">
        <Progress.Indicator class="progress-indicator" />
      </Progress.Root>
      <button onClick$={() => (progressSig.value = 100)}>Set to 100</button>
      <button onClick$={() => (progressSig.value = null)}>Set to null</button>
    </>
  );
});

// internal
import styles from '../snippets/progress.css?inline';
