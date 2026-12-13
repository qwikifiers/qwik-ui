import {
  Slot,
  component$,
  sync$,
  useContext,
  $,
  PropsOf,
  useSignal,
  Signal,
} from '@builder.io/qwik';
import { TooltipContextId, TriggerDataState } from './tooltip-context';
import { usePopover } from '../popover/use-popover';

/**
 * HTooltipTrigger is the trigger component for the Tooltip.
 */
export const HTooltipTrigger = component$((props: PropsOf<'button'>) => {
  const context = useContext(TooltipContextId);

  const openTimeout = useSignal<number | undefined>();
  const closeTimeout = useSignal<number | undefined>();

  const { showPopover, hidePopover } = usePopover(context.localId);

  const clearTimeoutIfExists = $((timeoutRef: Signal<number | undefined>) => {
    if (timeoutRef.value) {
      window.clearTimeout(timeoutRef.value);
      timeoutRef.value = undefined;
    }
  });

  const setTooltipState = $(
    (open: boolean, state: TriggerDataState, timeoutRef: Signal<number | undefined>) => {
      context.state.value = state;

      if (context.delayDuration > 0) {
        timeoutRef.value = window.setTimeout(() => {
          context.state.value = open ? 'open' : 'closed';
        }, context.delayDuration);
      } else {
        context.state.value = open ? 'open' : 'closed';
      }
    },
  );

  const setTooltipOpen$ = $(() => {
    clearTimeoutIfExists(closeTimeout);
    if (openTimeout.value || context.state.value === 'open') return;

    const open = () => {
      openTimeout.value = undefined;
      context.state.value = 'open';
      showPopover();
    };

    if (context.delayDuration > 0) {
      context.state.value = 'opening';
      openTimeout.value = window.setTimeout(open, context.delayDuration);
    } else {
      open();
    }
  });

  const setTooltipClosed$ = $(() => {
    clearTimeoutIfExists(openTimeout);
    hidePopover();
    setTooltipState(false, 'closing', closeTimeout);
  });

  const preventDefaultSync$ = sync$((e: Event) => {
    e.preventDefault();
  });

  const handleKeyDown$ = $(async (e: KeyboardEvent) => {
    if (context.state.value === 'open' && e.key === 'Escape') {
      e.preventDefault();
      setTooltipClosed$();
    }
  });

  const stopEscapeWhileOpen$ = sync$((e: KeyboardEvent, trigger: HTMLButtonElement) => {
    if (e.key === 'Escape' && trigger.getAttribute('data-state') === 'open') {
      e.preventDefault();
      e.stopPropagation();
    }
  });

  return (
    <button
      ref={context.triggerRef}
      onMouseOver$={[preventDefaultSync$, setTooltipOpen$]}
      onMouseLeave$={setTooltipClosed$}
      onFocus$={setTooltipOpen$}
      onBlur$={setTooltipClosed$}
      document:onKeyDown$={[stopEscapeWhileOpen$, handleKeyDown$]}
      aria-describedby={`${context.localId}-panel`}
      data-state={context.state.value}
      type="button"
      {...props}
      onClick$={[setTooltipClosed$, props.onClick$]}
    >
      <Slot />
    </button>
  );
});
