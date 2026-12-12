import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import styles from '../snippets/toggle.css?inline';
import { ToggleGroup } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const changes = useSignal<string[][]>([]);

  return (
    <div class="toggle-container">
      <ToggleGroup.Root
        multiple
        onChange$={(value: string[]) => {
          changes.value = [...changes.value, value];
        }}
      >
        <ToggleGroup.Item value="left" aria-label="Left aligned" class="toggle">
          Left
        </ToggleGroup.Item>
        <ToggleGroup.Item value="center" aria-label="Center aligned" class="toggle">
          Center
        </ToggleGroup.Item>
        <ToggleGroup.Item value="right" aria-label="Right aligned" class="toggle">
          Right
        </ToggleGroup.Item>
      </ToggleGroup.Root>
      <p data-testid="changes">onChange$: {JSON.stringify(changes.value)}</p>
    </div>
  );
});
