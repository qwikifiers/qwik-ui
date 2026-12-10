import { component$, useSignal } from '@builder.io/qwik';
import { Select } from '../src';

export const AnInlineOnChangeOnASingleSelectGetsAString = component$(() => (
  <Select.Root onChange$={(value) => value.toUpperCase()}></Select.Root>
));

export const AnInlineOnChangeOnAMultipleSelectGetsAStringArray = component$(() => (
  <Select.Root multiple onChange$={(value) => value.join()}></Select.Root>
));

export const ASingleSelectOnChangeRejectsAStringArrayHandler = component$(() => (
  // @ts-expect-error a single select's onChange$ gets a string
  <Select.Root onChange$={(value: string[]) => value.join()}></Select.Root>
));

export const ASelectBindValueTakesASignalThatStartsWithNoValue = component$(() => {
  const value = useSignal<string>();
  return <Select.Root bind:value={value}></Select.Root>;
});

export const AMultipleSelectBindValueTakesASignalThatStartsWithNoValue = component$(
  () => {
    const values = useSignal<string[]>();
    return <Select.Root multiple bind:value={values}></Select.Root>;
  },
);

export const ASelectBindDisplayValueTakesASignalThatStartsWithNoValue = component$(() => {
  const displayValue = useSignal<string>();
  return <Select.Root bind:displayValue={displayValue}></Select.Root>;
});
