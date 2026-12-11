import { $, component$, type PropsOf, Slot, useContext } from '@builder.io/qwik';
import { popoverContextId } from './popover-types';

export const HPopoverClose = component$((props: PropsOf<'button'>) => {
  const context = useContext(popoverContextId);

  const focusTriggerWhenFocusIsLost$ = $(() => {
    const focused = document.activeElement;
    if (focused && focused !== document.body) return;
    context.triggerRef?.value?.focus();
  });

  return (
    <button
      type="button"
      {...props}
      popovertarget={`${context.compId}-panel`}
      popoverTargetAction="hide"
      onClick$={[focusTriggerWhenFocusIsLost$, props.onClick$]}
    >
      <Slot />
    </button>
  );
});
