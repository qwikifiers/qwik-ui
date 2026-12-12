import type { QRL, Signal } from '@builder.io/qwik';
import type { KeyCode } from '../../utils/key-code.type';

export interface TabsContext {
  selectTab$: QRL<(tabId: string) => void>;
  onTabKeyDown$: QRL<(key: KeyCode, tabId: string) => void>;
  selectIfAutomatic$: QRL<(tabId: string, tab: HTMLElement | undefined) => void>;
  selectedTabIdSig: Signal<string | undefined>;
  tabsPrefix: string;
  selectedClassName?: string;
  vertical?: boolean;
}
