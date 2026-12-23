import { expect, test, type Page } from '@playwright/test';
import { PopoverOpenKeys, createTestDriver } from './popover.driver';
import {
  assertBoundingBoxExists,
  centerOf,
  recordPressEvents,
} from '../../utils/test-utils';

const getTopPopoverText = (page: Page) =>
  page.evaluate(() => {
    const [first, second] = [...document.querySelectorAll('[popover]')].map((popover) =>
      popover.getBoundingClientRect(),
    );
    const x =
      (Math.max(first.left, second.left) + Math.min(first.right, second.right)) / 2;
    const y =
      (Math.max(first.top, second.top) + Math.min(first.bottom, second.bottom)) / 2;
    return document.elementFromPoint(x, y)?.closest('[popover]')?.textContent?.trim();
  });

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/popover/${exampleName}`);

  const driver = createTestDriver(page);

  return {
    driver,
  };
}

test('@Visual diff', async ({ page }) => {
  const { driver: d } = await setup(page, 'basic');
  await expect(page).toHaveScreenshot('closed popover.png');

  await d.getTrigger().click();

  await expect(page).toHaveScreenshot('opened popover.png');
});

test.describe('Mouse Behavior', () => {
  test.describe('GIVEN a closed popover', () => {
    test(`WHEN clicking on the trigger
          THEN the popover should be opened`, async ({ page }) => {
      const { driver: d } = await setup(page, 'basic');
      await expect(d.getPopover()).toBeHidden();

      await d.getTrigger().click();

      await expect(d.getPopover()).toBeVisible();
    });

    test('WHEN clicking on the trigger THEN it leaves no timer running: one second after the panel opens, no 10 ms timer is still being set', async ({
      page,
    }) => {
      await page.addInitScript(() => {
        const pageWindow = window as Window & { tenMsTimers?: number };
        const setTimeoutOfPage = window.setTimeout;
        pageWindow.tenMsTimers = 0;
        window.setTimeout = ((
          handler: TimerHandler,
          delay?: number,
          ...args: unknown[]
        ) => {
          if (delay === 10) pageWindow.tenMsTimers = (pageWindow.tenMsTimers ?? 0) + 1;
          return setTimeoutOfPage(handler, delay, ...args);
        }) as typeof window.setTimeout;
      });
      const countTenMsTimers = () =>
        page.evaluate(() => (window as Window & { tenMsTimers?: number }).tenMsTimers);
      const { driver: d } = await setup(page, 'basic');

      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();
      const timersOnceOpen = await countTenMsTimers();
      await page.waitForTimeout(1000);

      expect(await countTenMsTimers()).toBe(timersOnceOpen);
    });
  });

  test.describe('GIVEN an open popover', () => {
    test(`WHEN clicking elsewhere on the page
          THEN the popover should close`, async ({ page }) => {
      const { driver: d } = await setup(page, 'basic');

      const { popover } = await d.openPopover('click');

      await page.mouse.click(0, 0);

      await expect(popover).toBeHidden();
    });

    test('WHEN clicking the trigger THEN the popover closes', async ({ page }) => {
      const { driver: d } = await setup(page, 'basic');
      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();

      await d.getTrigger().click();

      await expect(d.getPopover()).toBeHidden();
    });
  });

  test('GIVEN a panel with onToggle$ WHEN the popover opens and closes THEN onToggle$ runs each time', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'toggle-event');

    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();
    await expect(page.getByText('Panel is open!')).toBeVisible();

    await page.mouse.click(0, 0);
    await expect(d.getPopover()).toBeHidden();
    await expect(page.getByText('Panel is closed!')).toBeVisible();
  });

  test(`GIVEN a pair of popovers in auto mode
        WHEN clicking the first trigger
        AND clicking the second trigger
        THEN the first popover should close and the second one appear`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'auto');

    const { popover: firstPopover } = await d.openPopover('click', 0);
    const { popover: secondPopover } = await d.openPopover('click', 1);

    await expect(firstPopover).toBeHidden();
    await expect(secondPopover).toBeVisible();
  });

  test(`GIVEN an open manual popover
        WHEN clicking elsewhere on the page
        THEN the popover should remain open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'manual');

    // initial open
    await d.openPopover('click', 0);

    await page.mouse.click(0, 0);

    await expect(d.getPopoverByTextContent('Popover 1')).toBeVisible();
  });

  test(`GIVEN a pair of manual popovers
        WHEN clicking the first trigger on the page
        AND then clicking the second trigger
        THEN then both popovers should be opened`, async ({ page }) => {
    const { driver: d } = await setup(page, 'manual');

    const { popover: firstPopover } = await d.openPopover('click', 0);
    const { popover: secondPopover } = await d.openPopover('click', 1);

    await expect(firstPopover).toBeVisible();
    await expect(secondPopover).toBeVisible();
  });

  test.describe('GIVEN a pair of overlapping popovers', () => {
    test('WHEN opening the second popover after the first THEN it shows on top', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-popover-overlap');
      const [firstTrigger, secondTrigger] = await d.getAllTriggers();
      const [firstPopover, secondPopover] = await d.getAllPopovers();

      await firstTrigger.click();
      await expect(firstPopover).toBeVisible();
      await secondTrigger.click();
      await expect(secondPopover).toBeVisible();

      await expect
        .poll(() => getTopPopoverText(page))
        .toBe(await secondPopover.innerText());
    });

    test('WHEN opening the first popover after the second THEN it shows on top', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-popover-overlap');
      const [firstTrigger, secondTrigger] = await d.getAllTriggers();
      const [firstPopover, secondPopover] = await d.getAllPopovers();

      await secondTrigger.click();
      await expect(secondPopover).toBeVisible();
      await firstTrigger.click();
      await expect(firstPopover).toBeVisible();

      await expect
        .poll(() => getTopPopoverText(page))
        .toBe(await firstPopover.innerText());
    });
  });

  test('GIVEN a panel with its own style on a slow device WHEN it opens for the first time THEN it stays next to its trigger', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-popover-overlap');
    const [trigger] = await d.getAllTriggers();
    const [panel] = await d.getAllPopovers();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 20 });

    await trigger.click();
    await expect(panel).toBeVisible();
    await page.waitForTimeout(1500);

    const triggerBox = await trigger.boundingBox();
    const panelBox = await panel.boundingBox();
    assertBoundingBoxExists(triggerBox);
    assertBoundingBoxExists(panelBox);
    expect(panelBox.y).toBeCloseTo(triggerBox.y + triggerBox.height, 0);
  });

  test(`GIVEN a pair of manual opened popovers
        WHEN clicking the first trigger on the page
        AND clicking the second trigger
        THEN both popovers should be closed`, async ({ page }) => {
    const { driver: d } = await setup(page, 'manual');

    const { popover: firstPopover, trigger: firstTrigger } = await d.openPopover(
      'click',
      0,
    );
    const { popover: secondPopover, trigger: secondTrigger } = await d.openPopover(
      'click',
      1,
    );

    // Explicitly specifying click positions due to default behavior targeting the element's center,
    // which is obscured by the popover in this scenario.
    await firstTrigger.click({ position: { x: 1, y: 1 } });
    await secondTrigger.click({ position: { x: 1, y: 1 } });

    // Assert
    await expect(firstPopover).toBeHidden();
    await expect(secondPopover).toBeHidden();
  });

  test('GIVEN a trigger inside a form WHEN clicking it THEN the popover opens without submitting the form', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-form');

    await d.getTrigger().click();

    await expect(d.getPopover()).toBeVisible();
    await expect(page.getByTestId('submits')).toHaveText('form submits: 0');
  });

  test.describe('GIVEN a programmatic popover', () => {
    test(`WHEN the showPopover function is called
          THEN the popover should be open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-show');
      await expect(d.getPopover()).toBeHidden();
      const programmaticTrigger = page.getByRole('button', { name: 'show popover' });
      await programmaticTrigger.click();
      await expect(d.getPopover()).toBeVisible();
    });

    test(`WHEN clicking the button
          THEN the popover should be programmatically opened`, async ({ page }) => {
      const { driver: d } = await setup(page, 'programmatic');

      await expect(d.getPopover()).toBeHidden();

      const programmaticTrigger = page.getByRole('button');

      // Using `page` here because driver is scoped to the popover
      await expect(programmaticTrigger).toBeVisible();
      await programmaticTrigger.click();

      await expect(d.getPopover()).toBeVisible();
    });
  });

  test(`GIVEN an open programmatic popover
        WHEN the hidePopover function is called
        THEN the popover should be hidden`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-hide');
    const programmaticTrigger = page.getByRole('button', { name: 'hide popover' });
    // initial open
    await d.openPopover('click');
    await programmaticTrigger.click({ position: { x: 0, y: 0 } });
    await expect(d.getPopover()).toBeHidden();
  });
});

test.describe('Keyboard Behavior', () => {
  test.describe('GIVEN a closed popover', () => {
    for (const key of ['Enter', 'Space'] as PopoverOpenKeys[]) {
      test(`WHEN focusing on the button and pressing the '${key}' key
            THEN the popover should open`, async ({ page }) => {
        const { driver: d } = await setup(page, 'basic');
        await expect(d.getPopover()).toBeHidden();

        await d.getTrigger().press(key);
        await expect(d.getPopover()).toBeVisible();
      });
    }
  });

  test.describe('GIVEN an open popover', () => {
    for (const key of ['Enter', 'Space'] as PopoverOpenKeys[]) {
      test(`WHEN focusing on the button and pressing the '${key}' key
            THEN the popover should close`, async ({ page }) => {
        const { driver: d } = await setup(page, 'basic');

        // Open the popover
        await d.openPopover(key);

        await d.getTrigger().press(key);
        await expect(d.getPopover()).toBeHidden();
      });
    }

    test(`WHEN focusing on the button and pressing the 'Escape' key
          THEN the popover should close and the trigger focused`, async ({ page }) => {
      const { driver: d } = await setup(page, 'basic');

      // Open the popover
      await d.openPopover('Enter');

      // Close the popover
      await page.keyboard.press('Escape');

      await expect(d.getPopover()).toBeHidden();
      await expect(d.getTrigger()).toBeFocused();
    });

    test('WHEN pressing Escape inside the panel THEN focus goes back to the trigger', async ({
      page,
    }) => {
      await setup(page, 'test-close');
      const trigger = page.getByRole('button', { name: 'Open popover' });
      const close = page.getByRole('button', { name: 'Close' });
      await trigger.press('Enter');
      await expect(close).toBeVisible();
      await page.keyboard.press('Tab');
      await expect(close).toBeFocused();

      await page.keyboard.press('Escape');

      await expect(close).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  });

  test(`GIVEN a pair of auto popovers
        WHEN one popover is open with the enter key
        AND another popover is open with the enter key
        THEN the first popover should close and the second one appear`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'auto');

    const { popover: firstPopover } = await d.openPopover('Enter', 0);
    await d.openPopover('Enter', 1);

    await expect(firstPopover).toBeHidden();
  });

  test(`GIVEN a pair of manual opened popovers
        WHEN pressing enter on the first trigger on the page
        AND the same on the second trigger
        THEN then both popovers should be closed`, async ({ page }) => {
    const { driver: d } = await setup(page, 'manual');

    const { popover: firstPopover, trigger: firstTrigger } = await d.openPopover(
      'click',
      0,
    );
    const { popover: secondPopover, trigger: secondTrigger } = await d.openPopover(
      'click',
      1,
    );

    await secondTrigger.press('Enter');
    await expect(secondPopover).toBeHidden();

    // Assert
    await firstTrigger.press('Enter');
    await expect(firstPopover).toBeHidden();
  });

  test('GIVEN an open manual popover WHEN pressing Escape THEN it stays open', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'manual');
    const { popover } = await d.openPopover('click', 0);

    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);

    await expect(popover).toBeVisible();
  });

  test.describe('GIVEN a popover inside a modal', () => {
    test('WHEN pressing Escape on the trigger THEN it closes only the popover: the modal stays open', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const trigger = page.getByRole('button', { name: 'Open popover', exact: true });
      await trigger.click();
      const panel = page.locator('[popover]', { hasText: 'Inside popover' });
      await expect(panel).toBeVisible();
      await trigger.focus();

      await page.keyboard.press('Escape');

      await expect(panel).toBeHidden();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('WHEN pressing Escape inside the panel THEN it closes only the popover: the modal stays open', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Open popover', exact: true }).click();
      const panel = page.locator('[popover]', { hasText: 'Inside popover' });
      await expect(panel).toBeVisible();
      await page.getByRole('button', { name: 'Inside popover' }).focus();

      await page.keyboard.press('Escape');

      await expect(panel).toBeHidden();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('WHEN pressing Escape inside the panel THEN focus goes back to the popover trigger, inside the modal', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const trigger = page.getByRole('button', { name: 'Open popover', exact: true });
      await trigger.click();
      const panel = page.locator('[popover]', { hasText: 'Inside popover' });
      await expect(panel).toBeVisible();
      await page.getByRole('button', { name: 'Inside popover' }).focus();

      await page.keyboard.press('Escape');

      await expect(panel).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test('WHEN pressing Escape a second time THEN it closes the modal around the popover', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const trigger = page.getByRole('button', { name: 'Open popover', exact: true });
      await trigger.click();
      const panel = page.locator('[popover]', { hasText: 'Inside popover' });
      await expect(panel).toBeVisible();
      await trigger.focus();
      await page.keyboard.press('Escape');
      await expect(panel).toBeHidden();

      await page.keyboard.press('Escape');

      await expect(page.getByRole('dialog')).toBeHidden();
    });

    test('WHEN a manual popover is open THEN it lets Escape close the modal', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const trigger = page.getByRole('button', { name: 'Open manual popover' });
      await trigger.click();
      await expect(
        page.locator('[popover]', { hasText: 'Inside manual popover' }),
      ).toBeVisible();
      await trigger.focus();

      await page.keyboard.press('Escape');

      await expect(page.getByRole('dialog')).toBeHidden();
    });

    test('WHEN pressing Escape with focus elsewhere in the modal THEN it closes only the popover: Shift+Tab from the trigger to "Name", then Escape, leaves the modal open', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const trigger = page.getByRole('button', { name: 'Open popover', exact: true });
      await trigger.click();
      const panel = page.locator('[popover]', { hasText: 'Inside popover' });
      await expect(panel).toBeVisible();
      await trigger.focus();
      await page.keyboard.press('Shift+Tab');
      await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused();

      await page.keyboard.press('Escape');

      await expect(panel).toBeHidden();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test("WHEN an Escape is sent right after the popover opens THEN it doesn't reach the modal: the modal stays open", async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();

      await page
        .getByRole('button', { name: 'Open popover', exact: true })
        .evaluate((trigger: HTMLButtonElement) => {
          trigger.click();
          trigger.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
          );
        });
      await page.waitForTimeout(500);

      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('WHEN pressing Escape on the modal itself THEN it closes only the popover: an Escape sent to the dialog, where Safari can leave focus, leaves the modal open', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Open popover', exact: true }).click();
      await expect(
        page.locator('[popover]', { hasText: 'Inside popover' }),
      ).toBeVisible();

      await page
        .getByRole('dialog')
        .evaluate((dialog) =>
          dialog.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
          ),
        );
      await page.waitForTimeout(500);

      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('WHEN pressing Escape with a manual popover open inside it THEN it closes the outer popover: the modal stays open, and a second Escape closes it', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-nested-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Open popover', exact: true }).click();
      const manualTrigger = page.getByRole('button', { name: 'Open manual popover' });
      await manualTrigger.click();
      await expect(page.getByText('Inside manual popover')).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(manualTrigger).toBeHidden();
      await expect(page.getByRole('dialog')).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(page.getByRole('dialog')).toBeHidden();
    });

    test('WHEN pressing Escape with a Select list open inside it THEN it closes only the list: the popover and the modal stay open', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-nested-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Open popover', exact: true }).click();
      await page.getByRole('combobox').click();
      await expect(page.getByRole('listbox')).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(page.getByRole('listbox')).toBeHidden();
      await expect(
        page.getByRole('button', { name: 'Open manual popover' }),
      ).toBeVisible();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('WHEN pressing Escape with a Tooltip open inside it THEN it closes only the tooltip: the popover and the modal stay open', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-nested-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Open popover', exact: true }).click();
      await page.getByRole('button', { name: 'Help' }).focus();
      await expect(page.getByRole('tooltip')).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(page.getByRole('tooltip')).toBeHidden();
      await expect(
        page.getByRole('button', { name: 'Open manual popover' }),
      ).toBeVisible();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('WHEN pressing Escape with a Dropdown menu open inside it THEN it closes only the menu: the popover and the modal stay open', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-nested-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Open popover', exact: true }).click();
      await page.getByRole('button', { name: 'Actions' }).click();
      await expect(page.getByRole('menu')).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(page.getByRole('menu')).toBeHidden();
      await expect(
        page.getByRole('button', { name: 'Open manual popover' }),
      ).toBeVisible();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('WHEN pressing Escape with a Select list open inside it THEN focus goes back to the Select trigger, inside the popover', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-nested-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Open popover', exact: true }).click();
      const selectTrigger = page.getByRole('combobox');
      await selectTrigger.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('option', { name: 'Apple' })).toBeFocused();

      await page.keyboard.press('Escape');

      await expect(page.getByRole('listbox')).toBeHidden();
      await expect(selectTrigger).toBeFocused();
    });

    test('WHEN pressing Escape with a Dropdown menu open inside it THEN focus goes back to the Dropdown trigger, inside the popover', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-nested-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Open popover', exact: true }).click();
      const dropdownTrigger = page.getByRole('button', { name: 'Actions' });
      await dropdownTrigger.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('menuitem', { name: 'Copy' })).toBeFocused();

      await page.keyboard.press('Escape');

      await expect(page.getByRole('menu')).toBeHidden();
      await expect(dropdownTrigger).toBeFocused();
    });
  });

  test("GIVEN an open popover and focus outside any modal WHEN pressing Escape THEN it still closes only the popover: a page-level Escape listener on the trigger's parent doesn't run", async ({
    page,
  }) => {
    await page.goto('/headless/popover/test-escape-outside-modal');
    await page.getByRole('button', { name: 'Open popover' }).click();
    await expect(page.getByText('Popover content')).toBeVisible();
    await page.getByRole('textbox', { name: 'Name' }).focus();

    await page.keyboard.press('Escape');

    await expect(page.getByText('Popover content')).toBeHidden();
    await page.waitForTimeout(500);
    await expect(page.getByTestId('escapes')).toHaveText('escapes: 0');
  });

  test.describe('GIVEN a programmatic popover', () => {
    test(`WHEN the showPopover function is called
          THEN the popover should be open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-show');
      await expect(d.getPopover()).toBeHidden();
      const programmaticTrigger = page.getByRole('button', { name: 'show popover' });

      await programmaticTrigger.focus();
      await programmaticTrigger.press('Enter');

      await expect(d.getPopover()).toBeVisible();
    });

    test(`WHEN programmatically toggling the popover
          THEN the popover should open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'programmatic');

      const popover = d.getPopover();
      const programmaticTrigger = page.getByRole('button');

      await expect(popover).toBeHidden();

      await programmaticTrigger.press('o');

      await expect(popover).toBeVisible();
    });

    test(`WHEN programmatically toggling the popover
          THEN the popover should close`, async ({ page }) => {
      const { driver: d } = await setup(page, 'programmatic');

      // initial open
      const popover = d.getPopover();
      const programmaticTrigger = page.getByRole('button');
      await programmaticTrigger.press('o');
      await expect(popover).toBeVisible();

      await programmaticTrigger.press('o');

      await expect(popover).toBeHidden();
    });
  });

  test(`GIVEN an open programmatic popover
        WHEN the hidePopover function is called
        THEN the popover should be hidden`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-hide');

    // Initial open
    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();

    const programmaticTrigger = page.getByRole('button', { name: 'hide popover' });
    await programmaticTrigger.focus();
    await programmaticTrigger.press('Enter');

    await expect(d.getPopover()).toBeHidden();
  });
});

test.describe('Floating Behavior', () => {
  test('GIVEN a popover with the default placement and a gutter of 4 WHEN opening it THEN the panel opens 4px below the trigger, centered on it', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'floating');

    await d.getTrigger().click();

    await expect(d.getPopover()).toBeVisible();
    const trigger = await d.getTrigger().boundingBox();
    const panel = await d.getPopover().boundingBox();
    assertBoundingBoxExists(trigger);
    assertBoundingBoxExists(panel);
    expect(panel.y - (trigger.y + trigger.height)).toBeCloseTo(4, 0);
    expect(panel.x + panel.width / 2).toBeCloseTo(trigger.x + trigger.width / 2, 0);
  });

  test('GIVEN a popover on a right-to-left page WHEN opening it THEN the panel opens centered under the trigger', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'floating');
    await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));

    await d.getTrigger().click();

    await expect(d.getPopover()).toBeVisible();
    const trigger = await centerOf(d.getTrigger());
    const panel = await centerOf(d.getPopover());
    expect(panel.x).toBeCloseTo(trigger.x, 0);
  });

  test(`GIVEN a popover with placement set to right
        WHEN clicking the trigger
        THEN the popover should appear to the right of the trigger`, async ({ page }) => {
    const { driver: d } = await setup(page, 'placement');

    const popover = d.getPopover();
    const trigger = d.getTrigger();

    await trigger.click();

    await expect(popover).toBeVisible();

    const popoverBoundingBox = await popover.boundingBox();
    const triggerBoundingBox = await trigger.boundingBox();

    const triggerRightEdge =
      (triggerBoundingBox?.x ?? Number.MAX_VALUE) +
      (triggerBoundingBox?.width ?? Number.MAX_VALUE);

    expect(popoverBoundingBox?.x).toBeGreaterThan(triggerRightEdge);
  });

  test('GIVEN a popover with placement set to top-end WHEN opening it THEN the panel opens above the trigger, right edges aligned', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'corners');

    await d.getTrigger().click();

    await expect(d.getPopover()).toBeVisible();
    const trigger = await d.getTrigger().boundingBox();
    const panel = await d.getPopover().boundingBox();
    assertBoundingBoxExists(trigger);
    assertBoundingBoxExists(panel);
    expect(trigger.y - (panel.y + panel.height)).toBeCloseTo(4, 0);
    expect(panel.x + panel.width).toBeCloseTo(trigger.x + trigger.width, 0);
  });

  test(`GIVEN a popover with a gutter configured
        WHEN opening the popover
        THEN the popover should be spaced 40px from the trigger`, async ({ page }) => {
    const { driver: d } = await setup(page, 'gutter');

    const popover = d.getPopover();
    const trigger = d.getTrigger();

    await trigger.click();

    await expect(popover).toBeVisible();

    const popoverBoundingBox = await popover.boundingBox();
    const triggerBoundingBox = await trigger.boundingBox();

    const gutterSpace =
      (triggerBoundingBox?.y ?? 0) -
      ((popoverBoundingBox?.y ?? 0) + (popoverBoundingBox?.height ?? 0));
    expect(gutterSpace).toBe(40);
  });

  test(`GIVEN a popover with a flip configured
        WHEN scrolling the page
        THEN the popover flip to the opposite end once space runs out`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'flip');

    const popover = d.getPopover();
    const trigger = d.getTrigger();

    async function calculateYDiff() {
      const popoverBoundingBox = await popover.boundingBox();
      const triggerBoundingBox = await trigger.boundingBox();

      console.log(triggerBoundingBox, popoverBoundingBox);

      return (popoverBoundingBox?.y ?? 0) - (triggerBoundingBox?.y ?? 0);
    }

    // Introduce artificial spacing
    await trigger.evaluate((element) => (element.style.marginTop = '2000px'));
    await trigger.evaluate((element) => (element.style.marginBottom = '1000px'));

    await trigger.click();

    // Should be below the trigger
    await expect(popover).toBeVisible();

    let yDiff = await calculateYDiff();

    expect(yDiff).toBeGreaterThan(0);

    await page.evaluate(() => window.scrollBy(0, -400));

    await page.waitForTimeout(1000);

    // Should be above the trigger
    yDiff = await calculateYDiff();
    expect(yDiff).toBeLessThan(0);
  });

  test.describe('GIVEN a panel with shift beside its trigger', () => {
    test('WHEN its trigger is partly in view THEN the panel stays inside the window', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-shift-scroll');
      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();

      await page
        .getByTestId('scroller')
        .evaluate((scroller) => scroller.scrollTo(0, 320));

      await expect.poll(async () => (await d.getPopover().boundingBox())?.y).toBe(0);
    });

    test('WHEN the trigger scrolls out of view THEN the panel stays next to it', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-shift-scroll');
      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();

      await page
        .getByTestId('scroller')
        .evaluate((scroller) => scroller.scrollTo(0, 400));

      await expect
        .poll(async () => {
          const panel = await d.getPopover().boundingBox();
          const trigger = await d.getTrigger().boundingBox();
          return (panel?.y ?? 0) - ((trigger?.y ?? 0) + (trigger?.height ?? 0));
        })
        .toBeLessThanOrEqual(0);
    });
  });

  test('GIVEN a popover with bind:anchor WHEN opening it THEN the panel opens centered under the anchor, not the trigger', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-bind-anchor');

    await d.getTrigger().click();

    await expect(d.getPopover()).toBeVisible();
    const anchor = await centerOf(page.getByText('Anchor', { exact: true }));
    const panel = await centerOf(d.getPopover());
    expect(panel.x).toBeCloseTo(anchor.x, 0);
  });

  test('GIVEN a popover with floating={false} WHEN opening it THEN the panel stays where its own CSS puts it', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-floating-off');

    await d.getTrigger().click();

    await expect(d.getPopover()).toBeVisible();
    await expect(d.getPopover()).toHaveCSS('position', 'fixed');
    expect(await d.getPopover().boundingBox()).toMatchObject({ x: 0, y: 0 });
  });
});

test.describe('Modal', () => {
  const openPopover = async (page: Page) => {
    await page.getByRole('button', { name: 'Open popover' }).click();
    await expect(page.locator('[popover]')).toBeVisible();
  };

  test.describe('GIVEN a popover without modal', () => {
    test('WHEN a click closes the popover THEN that click reaches the button it lands on', async ({
      page,
    }) => {
      await setup(page, 'test-modal?modal=off');
      await openPopover(page);
      const outside = page.getByTestId('outside');
      const seenEvents = await recordPressEvents(outside);
      const { x, y } = await centerOf(outside);

      await page.mouse.click(x, y);

      await expect(page.locator('[popover]')).toBeHidden();
      await expect(outside).toHaveText('outside clicks: 1');
      expect(await seenEvents()).toContain('click');
    });

    test('WHEN the popover is open THEN an outside button stays exposed to screen readers', async ({
      page,
    }) => {
      await setup(page, 'test-modal?modal=off');
      await openPopover(page);

      await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveCount(1);
    });

    test('WHEN modal is turned on after the page loads THEN it takes effect', async ({
      page,
    }) => {
      await setup(page, 'test-modal?modal=off');
      await page.getByLabel('modal').check();
      await openPopover(page);
      const outside = page.getByTestId('outside');
      const seenEvents = await recordPressEvents(outside);
      const { x, y } = await centerOf(outside);

      await page.mouse.click(x, y);

      await expect(page.locator('[popover]')).toBeHidden();
      expect(await seenEvents()).toEqual([]);
    });
  });

  test.describe('GIVEN a popover with modal', () => {
    test('WHEN a press closes the popover THEN that press does not reach the button it lands on', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);
      const outside = page.getByTestId('outside');
      const seenEvents = await recordPressEvents(outside);
      const { x, y } = await centerOf(outside);

      await page.mouse.click(x, y);

      await expect(page.locator('[popover]')).toBeHidden();
      expect(await seenEvents()).toEqual([]);
      await expect(outside).toHaveText('outside clicks: 0');
    });

    test('WHEN a click closes the popover THEN that click does not follow the link it lands on', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);
      const { x, y } = await centerOf(page.getByText('Outside link'));

      await page.mouse.click(x, y);

      await expect(page.locator('[popover]')).toBeHidden();
      expect(new URL(page.url()).hash).toBe('');
    });

    test('WHEN the popover is open THEN an outside button is not hovered', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);
      const outside = page.getByTestId('outside');
      const { x, y } = await centerOf(outside);

      await page.mouse.move(x, y);

      expect(await outside.evaluate((button) => button.matches(':hover'))).toBe(false);
    });

    test('WHEN the popover is open THEN an outside button is hidden from screen readers', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);
      await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveCount(0);

      await page.keyboard.press('Escape');
      await expect(page.locator('[popover]')).toBeHidden();

      await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveCount(1);
    });

    test('WHEN the popover is open THEN the page does not scroll', async ({ page }) => {
      await setup(page, 'test-modal');
      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');

      await openPopover(page);
      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

      await page.keyboard.press('Escape');
      await expect(page.locator('[popover]')).toBeHidden();
      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
    });

    test('WHEN pressing Tab from the last element THEN focus stays inside the panel', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);
      const panelButton = page.getByRole('button', { name: /panel clicks/ });
      await expect(panelButton).toBeFocused();

      await page.keyboard.press('Tab');

      await expect(panelButton).toBeFocused();
    });

    test('WHEN the popover closes THEN it gives focus back to the trigger', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);
      await expect(page.getByRole('button', { name: /panel clicks/ })).toBeFocused();

      await page.keyboard.press('Escape');

      await expect(page.locator('[popover]')).toBeHidden();
      await expect(page.getByRole('button', { name: 'Open popover' })).toBeFocused();
    });

    test('WHEN a press outside closes the popover THEN it gives focus back to the trigger', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);
      await expect(page.getByRole('button', { name: /panel clicks/ })).toBeFocused();
      const { x, y } = await centerOf(page.getByTestId('outside'));

      await page.mouse.click(x, y);

      await expect(page.locator('[popover]')).toBeHidden();
      await expect(page.getByRole('button', { name: 'Open popover' })).toBeFocused();
    });

    test('WHEN a click is made from code on an outside button THEN it still goes through', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);
      const outside = page.getByTestId('outside');

      await outside.evaluate((button: HTMLButtonElement) => button.click());

      await expect(outside).toHaveText('outside clicks: 1');
    });

    test('WHEN a press on an outside button closes the popover THEN the next click on that button goes through', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);
      const outside = page.getByTestId('outside');
      const { x, y } = await centerOf(outside);
      await page.mouse.click(x, y);
      await expect(page.locator('[popover]')).toBeHidden();

      await outside.click();

      await expect(outside).toHaveText('outside clicks: 1');
    });

    test('WHEN a click comes right after the one that closes the popover THEN it goes through: two quick clicks on "outside" count 1', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);
      const outside = page.getByTestId('outside');
      const { x, y } = await centerOf(outside);

      await page.mouse.click(x, y);
      await page.mouse.click(x, y);

      await expect(page.locator('[popover]')).toBeHidden();
      await expect(outside).toHaveText('outside clicks: 1');
    });

    test('WHEN clicking a button inside the panel THEN the click still runs it', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);

      await page.getByRole('button', { name: /panel clicks/ }).click();

      await expect(page.getByRole('button', { name: /panel clicks/ })).toHaveText(
        'panel clicks: 1',
      );
    });

    test('WHEN clicking the trigger THEN it still closes the popover', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await openPopover(page);

      await page.getByRole('button', { name: 'Open popover' }).click();

      await expect(page.locator('[popover]')).toBeHidden();
    });

    test('WHEN modal is turned off after the page loads THEN it lets hover and clicks through again', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await page.getByLabel('modal').uncheck();
      await openPopover(page);
      const outside = page.getByTestId('outside');
      const { x, y } = await centerOf(outside);

      await page.mouse.move(x, y);
      expect(await outside.evaluate((button) => button.matches(':hover'))).toBe(true);
      await page.mouse.click(x, y);

      await expect(outside).toHaveText('outside clicks: 1');
      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
    });

    test('WHEN it is mounted in the browser THEN it stops the press', async ({
      page,
    }) => {
      await setup(page, 'test-modal');
      await page.getByLabel('mounted').uncheck();
      await page.getByLabel('mounted').check();
      await openPopover(page);
      const outside = page.getByTestId('outside');
      const seenEvents = await recordPressEvents(outside);
      const { x, y } = await centerOf(outside);

      await page.mouse.click(x, y);

      await expect(page.locator('[popover]')).toBeHidden();
      expect(await seenEvents()).toEqual([]);
    });

    test.describe('AND a touch screen', () => {
      test.use({ hasTouch: true });

      test('WHEN tapping outside THEN the tap only closes the popover', async ({
        page,
      }) => {
        await setup(page, 'test-modal');
        await page.getByRole('button', { name: 'Open popover' }).tap();
        await expect(page.locator('[popover]')).toBeVisible();
        const outside = page.getByTestId('outside');
        const seenEvents = await recordPressEvents(outside);
        const { x, y } = await centerOf(outside);

        await page.touchscreen.tap(x, y);

        await expect(page.locator('[popover]')).toBeHidden();
        expect(await seenEvents()).toEqual([]);
        await expect(outside).toHaveText('outside clicks: 0');
      });
    });
  });

  test('GIVEN a manual popover with modal WHEN clicking outside THEN it lets the click through', async ({
    page,
  }) => {
    await setup(page, 'test-modal-manual');
    await openPopover(page);
    const outside = page.getByTestId('outside');

    await outside.click();

    await expect(outside).toHaveText('outside clicks: 1');
    await expect(page.locator('[popover]')).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
  });

  test('GIVEN a popover with modal inside a modal WHEN pressing the modal backdrop THEN it only closes the popover', async ({
    page,
  }) => {
    await setup(page, 'test-modal-in-modal');
    await page.getByRole('button', { name: 'Open Modal' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await openPopover(page);

    await page.mouse.click(5, 5);

    await expect(page.locator('[popover]')).toBeHidden();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});

test.describe('Styles', () => {
  test.describe('GIVEN a floating panel', () => {
    test("WHEN it opens THEN it gets its anchor's width as --qwikui-popover-anchor-width: a 240px trigger gives 240px", async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-anchor-width');

      await d.getTrigger().click();

      await expect
        .poll(() =>
          d
            .getPopover()
            .evaluate((panel) =>
              getComputedStyle(panel).getPropertyValue('--qwikui-popover-anchor-width'),
            ),
        )
        .toBe('240px');
    });

    test('WHEN it opens THEN it keeps its own width: a narrow panel under a wide trigger stays narrow', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-anchor-width');

      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();

      expect(
        await d.getPopover().evaluate((panel) => panel.getBoundingClientRect().width),
      ).toBeLessThan(240);
    });

    test('WHEN it re-renders right after its first opening THEN it stays visible: with elementResize={false}, a panel attribute set 300 ms after opening leaves "Popover content" visible', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-floating-rerender');

      await page.getByRole('button', { name: 'Open popover' }).click();
      await expect(page.locator('[data-has-opened]')).toBeAttached();

      await expect(page.getByText('Popover content')).toBeVisible();
    });

    test('WHEN the app declares the layer order THEN padding and border utilities apply to it', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-layer-order');

      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();

      await expect(d.getPopover()).toHaveCSS('padding-top', '16px');
      await expect(d.getPopover()).toHaveCSS('border-top-width', '2px');
    });
  });

  test.describe('GIVEN a panel laid out with flex', () => {
    test('WHEN it is closed THEN it stays hidden', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-flex-panel');

      await expect(d.getTrigger()).toBeVisible();
      await expect(d.getPopover()).toBeHidden();
    });

    test('WHEN it is closed and does not float THEN it stays hidden', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-flex-panel-static');

      await expect(d.getTrigger()).toBeVisible();
      await expect(d.getPopover()).toBeHidden();
    });

    test('WHEN it is open THEN it shows', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-flex-panel');

      await d.getTrigger().click();

      await expect(d.getPopover()).toBeVisible();
      await expect(d.getPopover()).toHaveCSS('display', 'flex');
    });

    test('WHEN it closes THEN it is hidden again', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-flex-panel');
      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(d.getPopover()).toBeHidden();
    });
  });

  test('GIVEN an open panel WHEN pressing Escape THEN it swaps data-open for data-closed', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'basic');
    await d.getTrigger().click();
    await expect(d.getPopover()).toHaveAttribute('data-open');
    await expect(d.getPopover()).not.toHaveAttribute('data-closed');

    await page.keyboard.press('Escape');

    await expect(d.getPopover()).toHaveAttribute('data-closed');
    await expect(d.getPopover()).not.toHaveAttribute('data-open');
  });

  test('GIVEN a panel whose exit animation runs on data-closed WHEN the page loads THEN it stays hidden, with no animation running', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-closed-animation');

    expect(await d.getPopover().isVisible()).toBe(false);
    expect(await d.getPopover().evaluate((panel) => panel.getAnimations().length)).toBe(
      0,
    );
  });

  test('GIVEN a panel that has never opened WHEN the page loads THEN it has data-closed', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'basic');

    await expect(d.getPopover()).toHaveAttribute('data-closed');
  });

  test('GIVEN a panel with an exit animation WHEN pressing Escape THEN it stays on screen until the animation ends', async ({
    page,
  }) => {
    test.fail();
    await setup(page, 'test-exit-animation');
    await page.getByRole('button', { name: 'Open animated popover' }).click();
    const panel = page.locator('[popover]', { hasText: 'Animated popover' });
    await expect(panel).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(panel).toHaveAttribute('data-closed');

    await expect(panel).toBeVisible();
    await expect(panel).toBeHidden();
  });

  test('GIVEN a panel with an exit transition WHEN pressing Escape THEN it stays on screen until the transition ends', async ({
    page,
  }) => {
    await setup(page, 'test-exit-animation');
    await page.getByRole('button', { name: 'Open transitioned popover' }).click();
    const panel = page.locator('[popover]', { hasText: 'Transitioned popover' });
    await expect(panel).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(panel).toHaveAttribute('data-closed');

    await expect(panel).toBeVisible();
    await expect(panel).toBeHidden();
  });
});

test.describe('Close', () => {
  test.describe('GIVEN an open popover with a Popover.Close', () => {
    test('WHEN clicking Popover.Close THEN it closes the popover', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-close');
      await page.getByRole('button', { name: 'Open popover' }).click();
      await expect(d.getPopover()).toBeVisible();

      await page.getByRole('button', { name: 'Close' }).click();

      await expect(d.getPopover()).toBeHidden();
    });

    test('WHEN clicking Popover.Close THEN it also runs its own onClick$', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-close');
      await page.getByRole('button', { name: 'Open popover' }).click();
      await expect(d.getPopover()).toBeVisible();

      await page.getByRole('button', { name: 'Close' }).click();

      await expect(page.getByTestId('close-clicks')).toHaveText('close clicks: 1');
      await expect(d.getPopover()).toBeHidden();
    });

    test('WHEN pressing Enter on Popover.Close THEN it closes the popover', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-close');
      await page.getByRole('button', { name: 'Open popover' }).click();
      await expect(d.getPopover()).toBeVisible();

      await page.getByRole('button', { name: 'Close' }).press('Enter');

      await expect(d.getPopover()).toBeHidden();
    });

    test('WHEN a click on Popover.Close doesn\'t focus it, as in Safari, THEN it gives focus back to the trigger: a click from code on "Close" focuses "Open popover"', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-close');
      await page.getByRole('button', { name: 'Open popover' }).click();
      await expect(d.getPopover()).toBeVisible();
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

      await page
        .getByRole('button', { name: 'Close' })
        .evaluate((button: HTMLButtonElement) => button.click());

      await expect(d.getPopover()).toBeHidden();
      await expect(page.getByRole('button', { name: 'Open popover' })).toBeFocused();
    });
  });

  test('GIVEN an onClick$ on Popover.Close that moves focus WHEN clicking Popover.Close THEN it keeps focus there: focusing "Name" from onClick$ leaves focus on "Name"', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-close-focus');
    await page.getByRole('button', { name: 'Open popover' }).click();
    await expect(d.getPopover()).toBeVisible();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

    await page
      .getByRole('button', { name: 'Close' })
      .evaluate((button: HTMLButtonElement) => button.click());

    await expect(d.getPopover()).toBeHidden();
    await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused();
  });

  test.describe("GIVEN a modal opened from Popover.Close's onClick$", () => {
    test("WHEN it closes after a click that doesn't focus the button THEN it gives focus back to the popover's trigger", async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-close-opens-modal');
      const trigger = page.getByRole('button', { name: 'Open menu' });
      await trigger.dispatchEvent('click');
      await expect(page.getByRole('button', { name: 'Delete…' })).toBeVisible();

      await page.getByRole('button', { name: 'Delete…' }).dispatchEvent('click');
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');

      await expect(page.getByRole('dialog')).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test('WHEN it closes while onClick$ is still running THEN it gives focus back to the popover\'s trigger: with an onClick$ that never ends, Escape focuses "Open menu"', async ({
      page,
    }) => {
      await page.goto('/headless/popover/test-close-opens-modal?pending');
      const trigger = page.getByRole('button', { name: 'Open menu' });
      await trigger.dispatchEvent('click');
      await expect(page.getByRole('button', { name: 'Delete…' })).toBeVisible();

      await page.getByRole('button', { name: 'Delete…' }).dispatchEvent('click');
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');

      await expect(page.getByRole('dialog')).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  });

  test('GIVEN a Popover.Close inside a form WHEN clicking it THEN the popover closes without submitting the form', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-close-in-form');
    await page.getByRole('button', { name: 'Open popover' }).click();
    await expect(d.getPopover()).toBeVisible();

    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(d.getPopover()).toBeHidden();
    await expect(page.getByTestId('submits')).toHaveText('form submits: 0');
  });
});
