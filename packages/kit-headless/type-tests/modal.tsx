import { component$ } from '@builder.io/qwik';
import { Modal } from '../src';

export const AModalTitleRejectsAnId = component$(() => (
  // @ts-expect-error the Modal needs its own id on this part
  <Modal.Title id="own" />
));

export const AModalDescriptionRejectsAnId = component$(() => (
  // @ts-expect-error the Modal needs its own id on this part
  <Modal.Description id="own" />
));
