import { component$ } from '@builder.io/qwik';
import { Label } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <Label>
      <span>Nickname</span>
      <input type="text" />
    </Label>
  );
});
