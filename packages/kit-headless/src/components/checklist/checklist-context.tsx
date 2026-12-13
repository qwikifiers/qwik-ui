import { createContextId, type Signal } from '@builder.io/qwik';

export interface ChecklistState {
  items: Signal<boolean[]>;
}

export const ChecklistContext = createContextId<ChecklistState>('ChecklistContext');
