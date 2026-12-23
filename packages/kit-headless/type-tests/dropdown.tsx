import { component$ } from '@builder.io/qwik';
import { Dropdown } from '../src';

export const ADropdownGroupLabelRejectsAnId = component$(() => (
  // @ts-expect-error the Dropdown needs its own id on this part
  <Dropdown.GroupLabel id="own" />
));
