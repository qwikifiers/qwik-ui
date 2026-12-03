import { component$ } from '@builder.io/qwik';
import { Combobox } from '../src';

export const AnInlineOnChangeOnASingleComboboxGetsAString = component$(() => (
  <Combobox.Root onChange$={(value) => value.toUpperCase()}></Combobox.Root>
));

export const AnInlineOnChangeOnAMultipleComboboxGetsAStringArray = component$(() => (
  <Combobox.Root multiple onChange$={(value) => value.join()}></Combobox.Root>
));
