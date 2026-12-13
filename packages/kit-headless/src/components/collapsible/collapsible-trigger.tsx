import { $, PropsOf, Slot, component$, useContext, useOnWindow } from '@builder.io/qwik';
import { collapsibleContextId } from './collapsible-context';

export const HCollapsibleTrigger = component$<PropsOf<'button'>>(
  ({ onClick$, ...props }) => {
    const context = useContext(collapsibleContextId);
    const contentId = `${context.itemId}-content`;
    const triggerId = `${context.itemId}-trigger`;

    const handleClick$ = $(async () => {
      if (context.isOpenSig.value && context.collapsible === false) return;
      context.isOpenSig.value = !context.isOpenSig.value;
    });

    useOnWindow('resize', context.getContentDimensions$);

    return (
      <button
        type="button"
        {...props}
        id={triggerId}
        ref={context.triggerRef}
        disabled={context.isDisabledSig.value}
        data-disabled={context.isDisabledSig.value ? '' : undefined}
        aria-disabled={
          context.isDisabledSig.value ||
          (context.isOpenSig.value && context.collapsible === false)
            ? 'true'
            : 'false'
        }
        data-open={context.isOpenSig.value ? '' : undefined}
        data-closed={!context.isOpenSig.value ? '' : undefined}
        aria-expanded={context.isOpenSig.value}
        aria-controls={contentId}
        onClick$={[handleClick$, onClick$]}
      >
        <Slot />
      </button>
    );
  },
);
