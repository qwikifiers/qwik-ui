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

export const ASelectLabelRejectsAnId = component$(() => (
  // @ts-expect-error the Select needs its own id on this part
  <Select.Label id="own" />
));

export const ASelectDisplayValueRejectsAnId = component$(() => (
  // @ts-expect-error the Select needs its own id on this part
  <Select.DisplayValue id="own" />
));

export const ASelectDescriptionRejectsAnId = component$(() => (
  // @ts-expect-error the Select needs its own id on this part
  <Select.Description id="own" />
));

export const AnSelectErrorMessageRejectsAnId = component$(() => (
  // @ts-expect-error the Select needs its own id on this part
  <Select.ErrorMessage id="own" />
));

export const ASelectGroupLabelRejectsAnId = component$(() => (
  // @ts-expect-error the Select needs its own id on this part
  <Select.GroupLabel id="own" />
));
