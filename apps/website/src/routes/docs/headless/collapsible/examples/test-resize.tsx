import { component$ } from '@builder.io/qwik';
import { Collapsible } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <Collapsible.Root style={{ width: '80vw' }}>
      <Collapsible.Trigger>Trigger</Collapsible.Trigger>
      <Collapsible.Content>
        This content is long enough to wrap onto more lines when the window gets narrower.
        Its height then grows, so an animation that reads the content height has to follow
        the new value. A few more words make sure the text wraps on a narrow window, and
        stays on a few lines on a wide one.
      </Collapsible.Content>
    </Collapsible.Root>
  );
});
