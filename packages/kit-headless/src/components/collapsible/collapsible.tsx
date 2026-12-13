import {
  component$,
  Slot,
  useContextProvider,
  useId,
  useSignal,
  $,
  type Signal,
  type PropsOf,
  type QRL,
  useTask$,
} from '@builder.io/qwik';

import { type CollapsibleContext, collapsibleContextId } from './collapsible-context';
import { isBrowser } from '@builder.io/qwik/build';
import { useCollapsible } from './use-collapsible';

export type CollapsibleProps = PropsOf<'div'> & {
  id?: string;
  open?: boolean | undefined;
  'bind:open'?: Signal<boolean>;
  onChange$?: QRL<(open: boolean) => void>;
  /** @deprecated use `onChange$` instead */
  onOpenChange$?: QRL<(open: boolean) => void>;
  disabled?: boolean;
  triggerRef?: Signal<HTMLButtonElement>;
  collapsible?: boolean;
  accordionItem?: boolean;
};

export const HCollapsible = component$((props: CollapsibleProps) => {
  const {
    disabled,
    onOpenChange$,
    onChange$,
    'bind:open': givenIsOpenSig,
    id,
    triggerRef: givenTriggerRef,
    collapsible = true,
    open,
    accordionItem,
    ...rest
  } = props;

  const defaultOpenSig = useSignal<boolean>(open ?? false);
  const isOpenSig = givenIsOpenSig ?? defaultOpenSig;

  const isDisabledSig = useSignal<boolean>(!!disabled);
  useTask$(function followDisabled({ track }) {
    isDisabledSig.value = !!track(() => props.disabled);
  });

  const defaultTriggerRef = useSignal<HTMLButtonElement>();
  const triggerRef = givenTriggerRef ?? defaultTriggerRef;
  const contentRef = useSignal<HTMLElement>();

  const contentHeightSig = useSignal<number | null>(null);

  const { getHiddenHeight } = useCollapsible();

  const localId = useId();
  const itemId = id ?? localId;

  const notifiedOpenSig = useSignal<boolean>();

  useTask$(function onOpenChangeTask({ track }) {
    const isOpen = track(() => isOpenSig.value);
    const previousIsOpen = notifiedOpenSig.value;
    notifiedOpenSig.value = isOpen;
    if (!isBrowser || previousIsOpen === undefined || previousIsOpen === isOpen) return;

    // syntactic sugar
    onOpenChange$?.(isOpen);
    onChange$?.(isOpen);
  });

  const getContentDimensions$ = $(async () => {
    if (!contentRef.value) {
      throw new Error(
        'Qwik UI: There is no reference to the collapsible content element. Make sure to wrap the content in a <CollapsibleContent> component.',
      );
    }

    if (contentHeightSig.value === null) {
      contentHeightSig.value = await getHiddenHeight(contentRef.value);
    }

    if (contentHeightSig.value !== 0) {
      contentRef.value.style.setProperty(
        '--qwikui-collapsible-content-height',
        `${contentHeightSig.value}px`,
      );

      // support previous accordion animations
      if (accordionItem) {
        contentRef.value.style.setProperty(
          '--qwikui-accordion-content-height',
          `${contentHeightSig.value}px`,
        );
      }
    }
  });

  const context: CollapsibleContext = {
    isOpenSig,
    itemId,
    triggerRef,
    contentRef,
    contentHeightSig,
    getContentDimensions$,
    isDisabledSig,
    collapsible,
  };

  useContextProvider(collapsibleContextId, context);

  return (
    <div
      id={itemId}
      data-collapsible
      data-disabled={context.isDisabledSig.value ? '' : undefined}
      // Workaround: Qwik v1 only drops this server attribute when null.
      data-open={context.isOpenSig.value ? '' : null}
      data-closed={!context.isOpenSig.value ? '' : null}
      {...rest}
    >
      <Slot />
    </div>
  );
});
