import { component$, useSignal } from '@builder.io/qwik';
import { Separator } from '@qwik-ui/headless';

export default component$(() => {
  const isDiagonalShown = useSignal(false);

  return (
    <>
      <Separator data-testid="default" />
      <Separator orientation="vertical" data-testid="vertical" />
      <Separator decorative orientation="vertical" data-testid="decorative" />
      <button onClick$={() => (isDiagonalShown.value = true)}>
        Add a diagonal separator
      </button>
      {isDiagonalShown.value && (
        <Separator orientation={'diagonal' as never} data-testid="diagonal" />
      )}
    </>
  );
});
