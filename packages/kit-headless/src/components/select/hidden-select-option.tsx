import { PropsOf, component$, useContext } from '@builder.io/qwik';
import SelectContextId from './select-context';

type HiddenSelectOptionProps = {
  value: string;
  displayValue: string;
} & PropsOf<'option'>;

export const HiddenSelectOption = component$(
  ({ value, displayValue, ...rest }: HiddenSelectOptionProps) => {
    const context = useContext(SelectContextId);

    return (
      <option
        value={value}
        selected={context.selectedValuesSig.value.includes(value)}
        {...rest}
      >
        {displayValue}
      </option>
    );
  },
);
