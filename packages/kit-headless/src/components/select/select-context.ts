import { type Signal } from '@builder.io/qwik';

import { createContextId } from '@builder.io/qwik';
import { TItemsMap } from './select-root';

const SelectContextId = createContextId<SelectContext>('Select');

export default SelectContextId;

export type SelectContext = {
  // refs
  triggerRef: Signal<HTMLButtonElement | undefined>;
  popoverRef: Signal<HTMLElement | undefined>;
  listboxRef: Signal<HTMLUListElement | undefined>;
  groupRef: Signal<HTMLDivElement | undefined>;
  labelRef: Signal<HTMLDivElement | undefined>;
  highlightedItemRef: Signal<HTMLLIElement | undefined>;

  // core state
  itemsMapSig: Readonly<Signal<TItemsMap>>;
  selectedValuesSig: Signal<string[]>;
  highlightedIndexSig: Signal<number | null>;
  currDisplayValueSig: Signal<string | string[] | undefined>;
  isKeyboardFocusSig: Signal<boolean>;
  isMouseOverPopupSig: Signal<boolean>;
  isListboxOpenSig: Signal<boolean>;
  isDisabledSig: Signal<boolean>;
  localId: string;

  // user configurable
  scrollOptions?: ScrollIntoViewOptions;
  loop: boolean;
  multiple: boolean | undefined;

  /**
   * The name of the select element, used when submitting an HTML form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#name).
   */
  nameSig: Signal<string | undefined>;

  /**
   * Specifies that the user must select a value before submitting the form. See [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select#required).
   */
  isRequiredSig: Signal<boolean>;

  isInvalidSig?: Signal<boolean>;
};

export const groupContextId = createContextId<GroupContext>('Select-Group');

export type GroupContext = {
  groupLabelId: string;
};

export const selectItemContextId = createContextId<SelectItemContext>('Select-Option');

export type SelectItemContext = {
  isSelectedSig: Signal<boolean>;
};
