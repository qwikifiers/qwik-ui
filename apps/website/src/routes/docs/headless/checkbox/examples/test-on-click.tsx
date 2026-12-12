import { component$, useSignal } from '@builder.io/qwik';
import { Checkbox } from '@qwik-ui/headless';

export default component$(() => {
  const isCheckedSig = useSignal(false);
  const clicksSig = useSignal(0);

  return (
    <div class="flex flex-col gap-3">
      <Checkbox.Root
        bind:checked={isCheckedSig}
        onClick$={() => {
          clicksSig.value++;
        }}
        class="flex items-center gap-3 border-2 border-black p-2"
      >
        <Checkbox.Indicator class="flex h-[25px] w-[25px] items-center justify-center bg-slate-600">
          ✅
        </Checkbox.Indicator>
        I have read the README
      </Checkbox.Root>
      <p data-testid="clicks">onClick$ runs: {clicksSig.value}</p>
    </div>
  );
});
