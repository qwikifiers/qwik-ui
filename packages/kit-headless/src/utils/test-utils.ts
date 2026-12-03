import { expect, type Locator, type Page } from '@playwright/test';

export function assertBoundingBoxExists(
  box: { x: number; y: number; width: number; height: number } | null | undefined,
): asserts box is { x: number; y: number; width: number; height: number } {
  expect(box).not.toBeNull();
  expect(box).not.toBeUndefined();
}

const pressEvents = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'];

export async function recordPressEvents(target: Locator) {
  await target.evaluate((element, types) => {
    const seen: string[] = [];
    element.setAttribute('data-seen-events', '');
    for (const type of types) {
      element.addEventListener(type, () => {
        seen.push(type);
        element.setAttribute('data-seen-events', seen.join(' '));
      });
    }
  }, pressEvents);

  return async () => {
    const seen = await target.getAttribute('data-seen-events');
    return seen ? seen.split(' ') : [];
  };
}

const formEvents = ['input', 'change'];

export async function recordFormEvents(form: Locator) {
  await form.evaluate((element, types) => {
    const seen: string[] = [];
    for (const type of types) {
      element.addEventListener(type, (event) => {
        if (!(event.target instanceof HTMLSelectElement)) return;
        const values = [...event.target.selectedOptions].map((option) => option.value);
        seen.push(`${type}: ${values.join(', ')}`);
        element.setAttribute('data-seen-events', JSON.stringify(seen));
      });
    }
  }, formEvents);

  return async (): Promise<string[]> =>
    JSON.parse((await form.getAttribute('data-seen-events')) ?? '[]');
}

export async function recordTimers(page: Page, delay: number) {
  await page.addInitScript((timerDelay) => {
    const pageWindow = window as Window & { recordedTimers?: number };
    const setTimeoutOfPage = window.setTimeout;
    pageWindow.recordedTimers = 0;
    window.setTimeout = ((
      handler: TimerHandler,
      timeout?: number,
      ...args: unknown[]
    ) => {
      if (timeout === timerDelay) {
        pageWindow.recordedTimers = (pageWindow.recordedTimers ?? 0) + 1;
      }
      return setTimeoutOfPage(handler, timeout, ...args);
    }) as typeof window.setTimeout;
  }, delay);

  return () =>
    page.evaluate(
      () => (window as Window & { recordedTimers?: number }).recordedTimers ?? 0,
    );
}

export async function centerOf(target: Locator) {
  const box = await target.boundingBox();
  assertBoundingBoxExists(box);

  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}
