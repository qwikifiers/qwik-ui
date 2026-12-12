import { component$ } from '@builder.io/qwik';
import { Checkbox } from '@qwik-ui/headless';

export default component$(() => {
  return (
    <div class="flex flex-col gap-3">
      <Checkbox.Root class="flex items-center gap-3 border-2 border-black p-2">
        <Checkbox.Indicator class="flex h-[25px] w-[25px] items-center justify-center bg-slate-600">
          ✅
        </Checkbox.Indicator>
        Subscribe to the newsletter
      </Checkbox.Root>
      <Checkbox.Root
        initialValue={true}
        class="flex items-center gap-3 border-2 border-black p-2"
      >
        <Checkbox.Indicator class="flex h-[25px] w-[25px] items-center justify-center bg-slate-600">
          ✅
        </Checkbox.Indicator>
        Remember me
      </Checkbox.Root>
    </div>
  );
});
