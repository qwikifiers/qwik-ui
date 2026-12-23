import {
  $,
  PropsOf,
  QRL,
  Signal,
  Slot,
  component$,
  useSignal,
  useStyles$,
  useTask$,
  sync$,
  useContext,
} from '@builder.io/qwik';

import { modalContextId } from './modal-context';

import styles from './modal.css?inline';
import { useModal } from './use-modal';
import { isServer } from '@builder.io/qwik/build';
import { markScrollableElements, pageScroll } from '../../utils/page-scroll';

export type ModalProps = Omit<PropsOf<'dialog'>, 'open'> & {
  onShow$?: QRL<() => void>;
  onClose$?: QRL<() => void>;
  'bind:show': Signal<boolean>;
  closeOnBackdropClick?: boolean;
  alert?: boolean;
};

type InnerLayerEvent = Event & { isForInnerLayer?: boolean };
type OwnCloseEvent = Event & { isOwnClose?: boolean };

export const HModalPanel = component$((props: PropsOf<'dialog'>) => {
  useStyles$(styles);
  const {
    activateFocusTrap,
    closeModal,
    deactivateFocusTrap,
    showModal,
    trapFocus,
    wasModalBackdropClicked,
  } = useModal();
  const context = useContext(modalContextId);

  const panelRef = useSignal<HTMLDialogElement>();
  const isPageLoadedSig = useSignal(false);

  useTask$(async function toggleModal({ track, cleanup }) {
    const isOpen = track(() => context.showSig.value);
    track(() => panelRef.value);
    track(() => isPageLoadedSig.value);

    if (!panelRef.value) return;

    if (isOpen) {
      const findPartId = (part: 'title' | 'description') =>
        panelRef.value?.querySelector(`[data-qui-modal-${part}="${context.localId}"]`)
          ?.id;
      context.titleIdSig.value = findPartId('title');
      context.descriptionIdSig.value = findPartId('description');
    }

    const focusTrap = await trapFocus(panelRef.value);

    if (isOpen) {
      await showModal(panelRef.value);

      markScrollableElements(panelRef.value);

      pageScroll.disablePageScroll();
      activateFocusTrap(focusTrap);
    } else if (panelRef.value.open) {
      panelRef.value.dataset.closing = '';
      panelRef.value.inert = true;
      closeModal(panelRef.value).then(async (isClosed) => {
        if (isClosed) await context.onClose$?.();
      });
    }

    cleanup(async () => {
      if (isServer) return;
      await deactivateFocusTrap(focusTrap);
      if (isOpen) pageScroll.enablePageScroll();
    });

    if (isOpen) context.onShow$?.();
  });

  const closeOnBackdropClick$ = $(async (e: MouseEvent) => {
    if (context.alert === true || context.closeOnBackdropClickSig.value === false) {
      return;
    }

    // We do not want to close elements that dangle outside of the modal
    if (!(e.target instanceof HTMLDialogElement)) {
      return;
    }

    if (await wasModalBackdropClicked(panelRef.value, e)) {
      context.showSig.value = false;
    }
  });

  const preventCancelSync$ = sync$((e: Event) => {
    e.preventDefault();
  });

  const closeOnCancel$ = $((e: Event) => {
    if (e.defaultPrevented) context.showSig.value = false;
  });

  const markOwnCloseSync$ = sync$((e: Event, dialog: HTMLDialogElement) => {
    if (dialog.dataset.ownClose === undefined) return;
    delete dialog.dataset.ownClose;
    (e as OwnCloseEvent).isOwnClose = true;
  });

  const followNativeClose$ = $(async (e: OwnCloseEvent) => {
    if (e.isOwnClose || !context.showSig.value) return;
    context.showSig.value = false;
    await context.onClose$?.();
  });

  const openOnPageLoad$ = $(() => {
    isPageLoadedSig.value = true;
  });

  const handleKeyDownSync$ = sync$((e: KeyboardEvent) => {
    const keys = [' ', 'Enter'];

    if (e.target instanceof HTMLDialogElement && keys.includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === 'Escape') {
      if (e.cancelBubble) {
        (e as InnerLayerEvent).isForInnerLayer = true;
      } else {
        e.preventDefault();
      }
    }
  });

  const handleKeyDown$ = $((e: KeyboardEvent & InnerLayerEvent) => {
    if (e.key === 'Escape' && !e.isForInnerLayer) {
      context.showSig.value = false;
      e.stopPropagation();
    }
  });

  return (
    <dialog
      {...props}
      data-qui-modal-panel
      id={`${context.localId}-root`}
      aria-labelledby={props['aria-labelledby'] ?? context.titleIdSig.value}
      aria-describedby={props['aria-describedby'] ?? context.descriptionIdSig.value}
      // TODO: deprecate data-state in favor of data-open, data-closing, and data-closed
      data-state={context.showSig.value ? 'open' : 'closed'}
      data-open={context.showSig.value && ''}
      data-closed={!context.showSig.value && ''}
      role={context.alert === true ? 'alertdialog' : 'dialog'}
      ref={panelRef}
      onKeyDown$={[handleKeyDownSync$, handleKeyDown$, props.onKeyDown$]}
      onCancel$={[preventCancelSync$, closeOnCancel$, props.onCancel$]}
      onClose$={[markOwnCloseSync$, followNativeClose$, props.onClose$]}
      document:onQInit$={context.showSig.value ? openOnPageLoad$ : undefined}
      onMouseDown$={async (e) => {
        e.stopPropagation();
        await closeOnBackdropClick$(e);
      }}
    >
      <Slot />
    </dialog>
  );
});
