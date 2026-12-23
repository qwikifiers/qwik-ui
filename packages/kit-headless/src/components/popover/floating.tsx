import {
  Placement,
  ReferenceElement,
  arrow as _arrow,
  flip as _flip,
  hide as _hide,
  limitShift,
  offset as _offset,
  shift as _shift,
  autoUpdate,
  computePosition,
} from '@floating-ui/dom';
import {
  PropsOf,
  Slot,
  component$,
  useContext,
  useSignal,
  useTask$,
} from '@builder.io/qwik';

import { HPopoverPanelImpl } from './popover-panel-impl';
import { isServer } from '@builder.io/qwik/build';
import { popoverContextId } from './popover-types';

export const FloatingPopover = component$((props: PropsOf<'div'>) => {
  const context = useContext(popoverContextId);
  const isPositionedSig = useSignal(false);
  // sets floating UI config
  useTask$(async ({ track, cleanup }) => {
    track(() => context.isOpenSig.value);

    if (isServer) return;

    const anchor = context.anchorRef?.value
      ? context.anchorRef.value
      : context.triggerRef?.value;
    const popover = context.panelRef?.value;

    if (!popover || !anchor) return;

    const getPosition = () =>
      [popover.style.top, popover.style.left, popover.style.right].join();
    let lastPosition: string | undefined;

    const updatePosition = async () => {
      const middleware = [
        _offset(context.gutter),
        _hide({ strategy: context.hide }),
        context.flip && _flip(),
        context.shift && _shift({ limiter: limitShift() }),
        context.arrow &&
          _arrow({
            padding: 0,
            element: context.arrowRef?.value as Element,
          }),
      ];

      let placement;
      if (typeof context.floating === 'boolean') {
        placement = 'bottom';
      } else {
        placement = context.floating;
      }

      if (popover) {
        // ensures there is no brief flash of the popover before its placement
        popover.hidden = false;
        isPositionedSig.value = true;
      }

      popover.style.setProperty(
        '--qwikui-popover-anchor-width',
        `${(anchor as HTMLElement).offsetWidth}px`,
      );

      await computePosition(anchor as ReferenceElement, popover, {
        placement: placement as Placement,
        middleware,
        strategy: context.strategy,
      }).then(async (resolvedData) => {
        const { x, y } = resolvedData;

        const isRTL = document.documentElement.dir === 'rtl';

        if (isRTL) {
          const documentWidth = document.body.getBoundingClientRect().width;
          const popoverWidth = popover.getBoundingClientRect().width;
          const boundaryX = Math.max(x, 0);

          Object.assign(popover.style, {
            right: `${documentWidth - boundaryX - popoverWidth}px`,
            top: `${y}px`,
            transform: context.transform,
          });
        } else {
          Object.assign(popover.style, {
            left: `${x}px`,
            top: `${y}px`,
            transform: context.transform,
          });
        }

        lastPosition = getPosition();

        if (resolvedData.middlewareData.arrow && context.arrowRef?.value) {
          const { x, y } = resolvedData.middlewareData.arrow;

          Object.assign(context.arrowRef.value.style, {
            left: x != null ? `${x}px` : '',
            top: y != null ? `${y}px` : '',
          });
        }
      });
    };

    const cleanupFunc = autoUpdate(anchor as ReferenceElement, popover, updatePosition, {
      ancestorScroll: context.ancestorScroll,
      ancestorResize: context.ancestorResize,
      elementResize: context.elementResize,
      animationFrame: context.animationFrame,
    });
    cleanup(cleanupFunc);

    // Workaround: Qwik v1's first client render resets the panel's style.
    const styleObserver = new MutationObserver(() => {
      if (lastPosition === undefined || getPosition() === lastPosition) return;
      lastPosition = undefined;
      updatePosition();
    });
    styleObserver.observe(popover, { attributeFilter: ['style'] });
    cleanup(() => styleObserver.disconnect());
  });

  return (
    <HPopoverPanelImpl hidden={!isPositionedSig.value} {...props}>
      <Slot />
    </HPopoverPanelImpl>
  );
});
