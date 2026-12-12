import { component$, useSignal, useStyles$ } from '@builder.io/qwik';
import styles from '../snippets/toggle.css?inline';
import { ToggleGroup } from '@qwik-ui/headless';

export default component$(() => {
  useStyles$(styles);
  const changes = useSignal<string[]>([]);
  const centerClicks = useSignal(0);

  return (
    <div class="toggle-container">
      <ToggleGroup.Root
        onChange$={(value: string) => {
          changes.value = [...changes.value, value];
        }}
      >
        <ToggleGroup.Item value="left" aria-label="Left aligned" class="toggle">
          Left
        </ToggleGroup.Item>
        <ToggleGroup.Item
          value="center"
          aria-label="Center aligned"
          class="toggle"
          onClick$={() => {
            centerClicks.value++;
          }}
        >
          Center
        </ToggleGroup.Item>
        <ToggleGroup.Item value="right" aria-label="Right aligned" class="toggle">
          Right
        </ToggleGroup.Item>
      </ToggleGroup.Root>
      <p data-testid="changes">onChange$: {JSON.stringify(changes.value)}</p>
      <p data-testid="center-clicks">center onClick$ calls: {centerClicks.value}</p>
    </div>
  );
});
