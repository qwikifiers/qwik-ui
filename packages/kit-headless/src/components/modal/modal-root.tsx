import {
  PropsOf,
  QRL,
  Signal,
  Slot,
  component$,
  useContextProvider,
  useId,
  useSignal,
  useTask$,
} from '@builder.io/qwik';
import { ModalContext, modalContextId } from './modal-context';

type ModalRootProps = {
  onShow$?: QRL<() => void>;
  onClose$?: QRL<() => void>;
  'bind:show'?: Signal<boolean>;
  closeOnBackdropClick?: boolean;
  alert?: boolean;
} & PropsOf<'div'>;

export const HModalRoot = component$((props: ModalRootProps) => {
  const localId = useId();

  const {
    'bind:show': givenShowSig,
    closeOnBackdropClick,
    onShow$,
    onClose$,
    alert,
  } = props;

  const defaultShowSig = useSignal<boolean>(false);
  const showSig = givenShowSig ?? defaultShowSig;

  const closeOnBackdropClickSig = useSignal(closeOnBackdropClick);
  useTask$(function followCloseOnBackdropClick({ track }) {
    closeOnBackdropClickSig.value = track(() => props.closeOnBackdropClick);
  });

  const titleIdSig = useSignal<string | undefined>(`${localId}-title`);
  const descriptionIdSig = useSignal<string | undefined>(`${localId}-description`);

  const context: ModalContext = {
    localId,
    titleIdSig,
    descriptionIdSig,
    showSig,
    closeOnBackdropClickSig,
    onShow$,
    onClose$,
    alert,
  };

  useContextProvider(modalContextId, context);

  return (
    <div {...props}>
      <Slot />
    </div>
  );
});
