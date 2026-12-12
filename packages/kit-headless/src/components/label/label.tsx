import { PropsOf, Slot, component$, sync$ } from '@builder.io/qwik';

type LabelProps = PropsOf<'label'>;

export const HLabel = component$<LabelProps>((props) => {
  const handleMouseDownSync$ = sync$((event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target.closest('button, input, select, textarea')) return;
    if (!event.defaultPrevented && event.detail > 1) event.preventDefault();
  });

  return (
    <label {...props} onMouseDown$={[handleMouseDownSync$, props.onMouseDown$]}>
      <Slot />
    </label>
  );
});
