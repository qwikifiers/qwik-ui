import { component$ } from '@builder.io/qwik';
import { Select } from '../src';

export const AnInlineOnChangeOnASingleSelectGetsAString = component$(() => (
  <Select.Root onChange$={(value) => value.toUpperCase()}></Select.Root>
));

export const AnInlineOnChangeOnAMultipleSelectGetsAStringArray = component$(() => (
  <Select.Root multiple onChange$={(value) => value.join()}></Select.Root>
));

export const ASingleSelectOnChangeRejectsAStringArrayHandler = component$(() => (
  // @ts-expect-error
  <Select.Root onChange$={(value: string[]) => value.join()}></Select.Root>
));
