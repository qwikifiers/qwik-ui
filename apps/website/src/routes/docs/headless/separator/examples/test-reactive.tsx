import { component$, useSignal } from '@builder.io/qwik';
import { Separator } from '@qwik-ui/headless';

export default component$(() => {
  const orientation = useSignal<'horizontal' | 'vertical'>('vertical');
  const isDecorative = useSignal(false);

  return (
    <>
      <Separator
        orientation={orientation.value}
        decorative={isDecorative.value}
        data-testid="separator"
      />
      <button onClick$={() => (orientation.value = 'horizontal')}>Make horizontal</button>
      <button onClick$={() => (orientation.value = 'vertical')}>Make vertical</button>
      <button onClick$={() => (isDecorative.value = true)}>Make decorative</button>
    </>
  );
});
