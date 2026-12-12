import { component$, PropsOf, Slot, useContext } from '@builder.io/qwik';
import { tabsContextId } from './tabs-context-id';

export type TabListProps = PropsOf<'div'>;

// List of tabs that can be clicked to show different content.
export const HTabList = component$((props: TabListProps) => {
  const context = useContext(tabsContextId);

  return (
    <div
      role="tablist"
      aria-orientation={context.vertical ? 'vertical' : undefined}
      {...props}
    >
      <Slot />
    </div>
  );
});
