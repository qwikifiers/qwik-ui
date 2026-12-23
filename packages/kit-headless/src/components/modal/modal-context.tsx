import { QRL, Signal, createContextId } from '@builder.io/qwik';

export const modalContextId = createContextId<ModalContext>('qui-modal');

export type ModalContext = {
  // core state
  localId: string;
  titleIdSig: Signal<string | undefined>;
  descriptionIdSig: Signal<string | undefined>;
  showSig: Signal<boolean>;
  onShow$?: QRL<() => void>;
  onClose$?: QRL<() => void>;
  closeOnBackdropClickSig: Signal<boolean | undefined>;
  alert?: boolean;
};
