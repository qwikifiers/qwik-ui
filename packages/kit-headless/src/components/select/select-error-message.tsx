import { PropsOf, Slot, component$, useContext } from '@builder.io/qwik';
import SelectContextId from './select-context';

export const HSelectErrorMessage = component$((props: Omit<PropsOf<'div'>, 'id'>) => {
  const context = useContext(SelectContextId);
  const errorMessageId = `${context.localId}-error-message`;

  return (
    <div role="alert" {...props} id={errorMessageId}>
      <Slot />
    </div>
  );
});
