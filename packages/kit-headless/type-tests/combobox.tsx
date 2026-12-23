import { component$ } from '@builder.io/qwik';
import { Combobox } from '../src';

export const AnInlineOnChangeOnASingleComboboxGetsAString = component$(() => (
  <Combobox.Root onChange$={(value) => value.toUpperCase()}></Combobox.Root>
));

export const AnInlineOnChangeOnAMultipleComboboxGetsAStringArray = component$(() => (
  <Combobox.Root multiple onChange$={(value) => value.join()}></Combobox.Root>
));

export const AComboboxLabelRejectsAnId = component$(() => (
  // @ts-expect-error the Combobox needs its own id on this part
  <Combobox.Label id="own" />
));

export const AComboboxDescriptionRejectsAnId = component$(() => (
  // @ts-expect-error the Combobox needs its own id on this part
  <Combobox.Description id="own" />
));

export const AnComboboxErrorMessageRejectsAnId = component$(() => (
  // @ts-expect-error the Combobox needs its own id on this part
  <Combobox.ErrorMessage id="own" />
));

export const AComboboxGroupLabelRejectsAnId = component$(() => (
  // @ts-expect-error the Combobox needs its own id on this part
  <Combobox.GroupLabel id="own" />
));

export const AnComboboxItemLabelRejectsAnId = component$(() => (
  // @ts-expect-error the Combobox needs its own id on this part
  <Combobox.ItemLabel id="own" />
));
