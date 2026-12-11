import { expect, test, type Page } from '@playwright/test';
import { createTestDriver } from './modal.driver';
import AxeBuilder from '@axe-core/playwright';

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/modal/${exampleName}`);

  const driver = createTestDriver(page);

  return {
    driver,
  };
}

const openCloseExamples = ['hero', 'animatable'];

test('@Visual diff', async ({ page }) => {
  const { driver: d } = await setup(page, 'hero');
  await expect(page).toHaveScreenshot('closed modal.png');

  await d.getTrigger().click();

  await expect(page).toHaveScreenshot('opened modal.png');
});

openCloseExamples.forEach((example) => {
  test.describe('Mouse Behavior', () => {
    test(`GIVEN a ${example} modal
          WHEN clicking the modal trigger
          THEN open the modal`, async ({ page }) => {
      const { driver: d } = await setup(page, example);

      await d.getTrigger().click();
      await expect(d.getModal()).toBeVisible();
    });

    test(`GIVEN a ${example} open modalb n
          WHEN clicking the backdrop
          THEN close the modal`, async ({ page }) => {
      const { driver: d } = await setup(page, example);

      // initial open
      await d.getTrigger().click();
      await expect(d.getModal()).toBeVisible();

      // click top left corner
      await page.mouse.click(0, 0);
      await expect(d.getModal()).toBeHidden();
    });
  });

  test.describe('Keyboard Behavior', () => {
    test(`GIVEN a ${example} open modal
          WHEN pressing the escape key
          THEN close the modal`, async ({ page }) => {
      const { driver: d } = await setup(page, example);

      await d.openModal();

      await d.getTrigger().press('Escape');
      await expect(d.getModal()).toBeHidden();
    });
  });
});

test('a click on the backdrop leaves the modal open when closeOnBackdropClick is false', async ({
  page,
}) => {
  const { driver: d } = await setup(page, 'backdrop-close');
  await d.getTrigger().click();
  await expect(d.getModal()).toBeVisible();

  await page.mouse.click(0, 0);
  await page.waitForTimeout(500);

  await expect(d.getModal()).toBeVisible();
});

test.describe('Scroll locking', () => {
  test(`GIVEN a modal
        WHEN the modal is opened
        THEN the body should have overflow hidden`, async ({ page }) => {
    const { driver: d } = await setup(page, 'scroll-lock');

    await expect(page.locator('body')).toHaveCSS('overflow', 'visible');

    await d.openModal();

    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  });

  test(`GIVEN an open modal that has overflow hidden on the body
        WHEN the modal is closed
        THEN the body should not have overflow hidden`, async ({ page }) => {
    const { driver: d } = await setup(page, 'scroll-lock');

    expect(
      await page.evaluate(() => {
        const { overflow } = getComputedStyle(document.body);
        return overflow === 'hidden';
      }),
    ).toBe(false);

    await d.openModal();

    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

    await d.getTrigger().press('Escape');
    await expect(d.getModal()).toBeHidden();

    await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
  });

  test(`GIVEN two open modals, one nested inside the other
        WHEN the second modal is opened
        THEN the page's scrollbar shoud remain hidden`, async ({ page }) => {
    const { driver: d } = await setup(page, 'nested');

    await d.openModal();

    await page.getByRole('button', { name: 'Nested Modal Trigger' }).click();
    await expect(page.getByRole('dialog').nth(1)).toBeVisible();
    await expect(page.getByRole('dialog').nth(1)).toHaveText('Nested Modal Content');

    expect(
      await page.evaluate(() => {
        const { overflow } = getComputedStyle(document.body);
        return overflow === 'hidden';
      }),
    ).toBe(true);
  });

  test(`GIVEN two open modals, one nested inside the other
        WHEN the nested modal's backdrop is clicked
        THEN the body should still have overflow hidden`, async ({ page }) => {
    const { driver: d } = await setup(page, 'nested');

    await d.openModal();

    await page.getByRole('button', { name: 'Nested Modal Trigger' }).click();
    await expect(page.getByRole('dialog').nth(1)).toBeVisible();
    await expect(page.getByRole('dialog').nth(1)).toHaveText('Nested Modal Content');

    await page.mouse.click(0, 0);

    expect(
      await page.evaluate(() => {
        const { overflow } = getComputedStyle(document.body);
        return overflow === 'hidden';
      }),
    ).toBe(true);
  });

  test(`GIVEN a modal with an inner scroll container
        WHEN the modal is opened
        THEN both the panel and the inner container are marked scrollable`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'inner-scroll');

    await d.openModal();

    // noscroll only allows touch-scrolling on elements it has marked; the panel
    // and any inner scroll container must both carry the marker (#1113).
    await expect(d.getModal()).toHaveAttribute('data-noscroll-target-scrollable', '');
    await expect(page.getByTestId('inner-scroll')).toHaveAttribute(
      'data-noscroll-target-scrollable',
      '',
    );
  });

  test(`GIVEN a modal
    WHEN navigating to another page in SPA
    THEN the body should not have overflow hidden`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-spa-scroll');

    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');

    await d.openModal();

    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

    await page.click('[q\\:link]');

    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  });

  test('the page stays locked when one of two sibling modals closes', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-siblings');
    await d.getTrigger().click();
    await page.getByRole('button', { name: 'Open second' }).click();
    await expect(page.getByRole('dialog', { name: 'Second' })).toBeVisible();

    await page.getByRole('button', { name: 'Close second' }).click();
    await expect(page.getByRole('dialog', { name: 'Second' })).toBeHidden();

    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  });

  test('the page unlocks once both sibling modals are closed', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-siblings');
    await d.getTrigger().click();
    await page.getByRole('button', { name: 'Open second' }).click();
    await page.getByRole('button', { name: 'Close second' }).click();
    await expect(page.getByRole('dialog', { name: 'Second' })).toBeHidden();

    await page.getByRole('button', { name: 'Close first' }).click();
    await expect(page.getByRole('dialog', { name: 'First' })).toBeHidden();

    await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
  });

  test('the page stays locked when a nested modal closes and its root modal stays open', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'nested');
    await d.openModal();
    await page.getByRole('button', { name: 'Nested Modal Trigger' }).click();
    await expect(page.getByRole('dialog').nth(1)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByText('Nested Modal Content')).toBeHidden();
    await expect(d.getModal()).toBeVisible();

    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  });

  test('the page unlocks once two nested modals are both closed', async ({ page }) => {
    const { driver: d } = await setup(page, 'nested');
    await d.openModal();
    await page.getByRole('button', { name: 'Nested Modal Trigger' }).click();
    await expect(page.getByRole('dialog').nth(1)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog').nth(1)).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(d.getModal()).toBeHidden();

    await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
  });

  test('the page stays locked when a modal popover inside an open modal closes', async ({
    page,
  }) => {
    await page.goto('/headless/popover/test-modal-in-modal');
    await page.getByRole('button', { name: 'Open Modal' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Open popover' }).click();
    await expect(page.locator('[popover]')).toBeVisible();

    await page.getByRole('button', { name: 'Open popover' }).click();
    await expect(page.locator('[popover]')).toBeHidden();

    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  });
});

test.describe('Focus Trap', () => {
  test(`GIVEN a modal with focusable elements inside
        WHEN the modal is opened
        THEN focus should go to the first focusable element`, async ({ page }) => {
    const { driver: d } = await setup(page, 'focus-trap');

    await d.openModal();
    const insideInput = page.getByRole('textbox', { name: 'inside input' });

    await expect(insideInput).toBeFocused();
  });

  test(`GIVEN an open modal with focus trapping and     focusable elements
        WHEN the last focusable element is focused
        AND the tab key is pressed
        THEN focus should loop back to the first focusable element`, async ({ page }) => {
    const { driver: d } = await setup(page, 'focus-trap');

    await d.openModal();
    const insideInput = page.getByRole('textbox', { name: 'inside input' });
    const insideButton = page.getByRole('button', { name: 'inside button' });

    await expect(insideInput).toBeFocused();
    await insideInput.press('Tab');
    await expect(insideButton).toBeFocused();
    await insideButton.press('Tab');
    await expect(insideInput).toBeFocused();
  });
});

test.describe('Nested Modals', () => {
  test(`GIVEN two open modals, one nested inside the other
  WHEN the second modal's backdrop is clicked
  THEN the first modal should remain open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'nested');

    await d.openModal();

    await page.getByRole('button', { name: 'Nested Modal Trigger' }).click();
    await expect(page.getByRole('dialog').nth(1)).toBeVisible();
    await expect(page.getByRole('dialog').nth(1)).toHaveText('Nested Modal Content');

    await page.mouse.click(0, 0);

    await expect(page.getByRole('dialog').nth(1)).toBeHidden();
    await expect(d.getModal()).toBeVisible();
  });

  test(`GIVEN two open modals, one nested inside the other
  WHEN the enter key is pressed on the nested modal trigger
  THEN the second modal should be opened`, async ({ page }) => {
    const { driver: d } = await setup(page, 'nested');

    await d.openModal();
    const insideButton = page.getByRole('button', { name: 'Nested Modal Trigger' });

    await insideButton.press('Enter');

    await expect(page.getByRole('dialog').nth(1)).toBeVisible();
  });

  test(`GIVEN two open modals, one nested inside the other
  WHEN the escape key is pressed
  THEN the first modal should remain open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'nested');

    await d.openModal();

    await page.getByRole('button', { name: 'Nested Modal Trigger' }).click();
    await expect(page.getByRole('dialog').nth(1)).toBeVisible();
    await expect(page.getByRole('dialog').nth(1)).toHaveText('Nested Modal Content');

    await page.keyboard.press('Escape');

    await expect(page.getByRole('dialog').nth(1)).toBeHidden();
    await expect(d.getModal()).toBeVisible();
  });
});

test.describe('Callbacks', () => {
  test(`GIVEN a modal with bind:show defaulting to false
        WHEN the page loads
        THEN onClose$ should NOT be called`, async ({ page }) => {
    await setup(page, 'test-callbacks');

    await expect(page.getByTestId('close-count')).toHaveText('onClose count: 0');
  });

  test(`GIVEN a modal with bind:show defaulting to false
        WHEN the page loads
        THEN onShow$ should NOT be called`, async ({ page }) => {
    await setup(page, 'test-callbacks');

    await expect(page.getByTestId('show-count')).toHaveText('onShow count: 0');
  });

  test(`GIVEN a closed modal
        WHEN the modal is opened
        THEN onShow$ should be called once`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-callbacks');

    await d.getTrigger().click();
    await expect(d.getModal()).toBeVisible();

    await expect(page.getByTestId('show-count')).toHaveText('onShow count: 1');
  });

  test(`GIVEN an open modal
        WHEN the modal is closed
        THEN onClose$ should be called once`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-callbacks');

    await d.getTrigger().click();
    await expect(d.getModal()).toBeVisible();

    await page.getByRole('button', { name: 'Close' }).click();
    await expect(d.getModal()).toBeHidden();

    await expect(page.getByTestId('close-count')).toHaveText('onClose count: 1');
  });

  test(`GIVEN a modal opened and closed twice
        WHEN the modal is opened and closed a second time
        THEN onShow$ and onClose$ should each have been called twice`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-callbacks');

    for (let i = 0; i < 2; i++) {
      await d.getTrigger().click();
      await expect(d.getModal()).toBeVisible();
      await page.getByRole('button', { name: 'Close' }).click();
      await expect(d.getModal()).toBeHidden();
    }

    await expect(page.getByTestId('show-count')).toHaveText('onShow count: 2');
    await expect(page.getByTestId('close-count')).toHaveText('onClose count: 2');
  });

  test('Close works while onShow$ still runs: with an onShow$ that never ends, a click on "Close" closes the modal', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-pending-show');
    await d.getTrigger().click();
    await expect(d.getModal()).toBeVisible();

    await page.getByRole('button', { name: 'Close' }).click();

    await expect(d.getModal()).toBeHidden();
  });

  test('the page keeps updating while onShow$ runs: with an onShow$ that never ends, a click on the counter in the modal shows "clicks: 1"', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-pending-show');
    await d.getTrigger().click();
    await expect(d.getModal()).toBeVisible();

    await page.getByRole('button', { name: 'clicks: 0' }).click();

    await expect(page.getByRole('button', { name: 'clicks: 1' })).toBeVisible();
  });
});

test.describe('Initially open', () => {
  test('a modal whose bind:show starts true is open when the page loads', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-open-on-load');

    await expect(d.getModal()).toBeVisible();
  });

  test('a modal open on load locks the page scroll', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-open-on-load');
    await expect(d.getModal()).toBeVisible();

    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  });

  test('a modal open on load closes', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-open-on-load');
    await expect(d.getModal()).toBeVisible();

    await page.getByRole('button', { name: 'Close' }).click();

    await expect(d.getModal()).toBeHidden();
  });

  test('a modal whose bind:show is true when it mounts in the browser is open', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-open-on-mount');

    await page.getByRole('button', { name: 'Mount Modal' }).click();

    await expect(d.getModal()).toBeVisible();
  });

  test('onShow$ runs once, in the browser, for a modal open on load', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-open-on-load');
    await expect(d.getModal()).toBeVisible();

    await expect(page.getByTestId('show-count')).toHaveText('onShow count: 1');
    await expect(page.getByTestId('shown-on')).toHaveText('onShow ran on: the browser');
  });
});

test.describe('Closing', () => {
  test('onClose$ runs after the dialog has closed', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-unmount-on-close');
    await d.openModal();

    await page.getByRole('button', { name: 'Close' }).click();

    await expect(page.getByTestId('dialog-state')).toHaveText('dialog on close: closed');
  });

  test('the page is usable after an onClose$ that unmounts the modal', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-unmount-on-close');
    await d.openModal();

    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByTestId('dialog-state')).toHaveText('dialog on close: closed');

    await page.getByRole('button', { name: /outside clicks/ }).click();
    await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveText(
      'outside clicks: 1',
    );
    await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
  });

  test('Modal.Close runs its own onClick$ and still closes the modal: a Close whose onClick$ counts clicks counts 1, and the modal closes', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-close-buttons');
    await d.openModal();

    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByTestId('saves')).toHaveText('saves: 1');
    await expect(d.getModal()).toBeHidden();
  });

  test('Modal.Close closes a modal that has no bind:show', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-close-buttons');
    await d.openModal();

    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(d.getModal()).toBeHidden();
  });

  test('a closing modal ignores clicks on its controls: a second click on Save during the exit animation runs its onClick$ only once', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-close-buttons');
    await d.openModal();
    const save = page.getByRole('button', { name: 'Save' });
    const box = await save.boundingBox();
    if (!box) throw new Error('Save has no box');

    await save.click();
    await expect(d.getModal()).toHaveAttribute('data-closing', '');
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);

    await expect(d.getModal()).toBeHidden();
    await expect(page.getByTestId('saves')).toHaveText('saves: 1');
  });

  test('a modal reopened during its closing animation stays open', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-reopen');
    await d.openModal();
    await expect(d.getModal()).toHaveAttribute('data-open');

    await page.getByRole('button', { name: 'Close and reopen' }).click();
    await expect(page.getByTestId('show-count')).toHaveText('onShow count: 2');
    await page.waitForTimeout(500);

    await expect(d.getModal()).toBeVisible();
    await expect(page.getByTestId('close-count')).toHaveText('onClose count: 0');
  });

  test('a modal reopened from onClose$ stays open: closing it reopens it once, the modal ends open and onClose$ runs once', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-reopen');
    await d.openModal();
    await expect(d.getModal()).toHaveAttribute('data-open');

    await page.getByRole('button', { name: 'Close, then reopen from onClose$' }).click();
    await expect(page.getByTestId('show-count')).toHaveText('onShow count: 2');
    await page.waitForTimeout(500);

    await expect(d.getModal()).toBeVisible();
    await expect(page.getByTestId('close-count')).toHaveText('onClose count: 1');
  });

  test('a modal reopened before its closing code has loaded stays open', async ({
    page,
  }) => {
    await page.route(/useModal_(closeModal|supportClosingAnimation)/, async (route) => {
      await page.waitForTimeout(300);
      await route.continue();
    });
    const { driver: d } = await setup(page, 'test-reopen');
    await d.openModal();
    await expect(d.getModal()).toHaveAttribute('data-open');

    const closingCodeRequest = page.waitForRequest(/useModal_closeModal/);
    await page.getByRole('button', { name: 'Close and reopen' }).click();
    await closingCodeRequest;
    await expect(page.getByTestId('show-count')).toHaveText('onShow count: 2');
    await page.waitForTimeout(1000);

    await expect(d.getModal()).toBeVisible();
    await expect(page.getByTestId('close-count')).toHaveText('onClose count: 0');
  });

  test('a panel with an animation duration but no animation closes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const { driver: d } = await setup(page, 'test-reduced-motion');
    await d.openModal();

    await page.getByRole('button', { name: 'Close' }).click();

    await expect(d.getModal()).toBeHidden();
  });

  test.describe('a close the browser makes', () => {
    const blurFocus = (page: Page) =>
      page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

    test('dialog.close() from code closes the modal: bind:show turns false and onClose$ runs once', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-native-close');
      await d.openModal();

      await d.getModal().evaluate((dialog: HTMLDialogElement) => dialog.close());

      await expect(page.getByTestId('is-open')).toHaveText('bind:show: false');
      await expect(page.getByTestId('close-count')).toHaveText('onClose count: 1');
    });

    test('Escape with focus outside the dialog closes the modal: bind:show turns false and onClose$ runs once', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-native-close');
      await d.openModal();
      await blurFocus(page);

      await page.keyboard.press('Escape');

      await expect(d.getModal()).toBeHidden();
      await expect(page.getByTestId('is-open')).toHaveText('bind:show: false');
      await expect(page.getByTestId('close-count')).toHaveText('onClose count: 1');
    });

    test('Escape with focus outside the dialog still plays the exit animation: the dialog stays open with data-closing until the animation ends', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-native-close');
      await d.openModal();
      await d.getModal().evaluate((dialog: HTMLDialogElement) => {
        new MutationObserver(() => {
          if (dialog.open && dialog.hasAttribute('data-closing')) {
            dialog.dataset.closingWhileOpen = '';
          }
        }).observe(dialog, { attributes: true, attributeFilter: ['data-closing'] });
      });
      await blurFocus(page);

      await page.keyboard.press('Escape');

      await expect(d.getModal()).toBeHidden();
      await expect(page.locator('dialog')).toHaveAttribute('data-closing-while-open', '');
    });

    test('the page scrolls again once the browser has closed the modal: dialog.close() brings body overflow back to visible', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-native-close');
      await d.openModal();
      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

      await d.getModal().evaluate((dialog: HTMLDialogElement) => dialog.close());

      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
    });

    test('one click on the trigger opens the modal again after the browser closed it: the onShow$ count goes from 1 to 2', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-native-close');
      await d.openModal();
      await expect(page.getByTestId('show-count')).toHaveText('onShow count: 1');
      await d.getModal().evaluate((dialog: HTMLDialogElement) => dialog.close());
      await expect(page.getByTestId('is-open')).toHaveText('bind:show: false');

      await d.getTrigger().click();

      await expect(d.getModal()).toBeVisible();
      await expect(page.getByTestId('show-count')).toHaveText('onShow count: 2');
    });

    test('a close the modal starts runs onClose$ once: the Close button gives an onClose$ count of 1', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-native-close');
      await d.openModal();

      await page.getByRole('button', { name: 'Close' }).click();
      await expect(d.getModal()).toBeHidden();
      await page.waitForTimeout(500);

      await expect(page.getByTestId('close-count')).toHaveText('onClose count: 1');
    });

    test('an onClose$ given to Modal.Panel still runs: dialog.close() counts one close event on the panel', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-native-close');
      await d.openModal();

      await d.getModal().evaluate((dialog: HTMLDialogElement) => dialog.close());

      await expect(page.getByTestId('panel-close-events')).toHaveText(
        'panel close events: 1',
      );
    });
  });
});

test.describe('Styles', () => {
  test('a closed panel laid out with flex stays hidden', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-flex-panel');

    await expect(d.getTrigger()).toBeVisible();
    await expect(page.locator('dialog')).toBeHidden();
  });

  test('a panel laid out with flex shows when open', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-flex-panel');

    await d.openModal();

    await expect(d.getModal()).toHaveCSS('display', 'flex');
  });

  test('a max-width utility applies to an open panel when the app declares the layer order', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-layer-order');

    await d.openModal();

    await expect(d.getModal()).toHaveCSS('max-width', '448px');
  });

  test('a modal closes while a transition runs on a button inside it', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-inner-transition');
    await d.openModal();
    const close = page.getByRole('button', { name: 'Close' });
    await close.hover();

    await close.click();
    await page.mouse.move(5, 5, { steps: 5 });

    await expect(d.getModal()).toBeHidden();
  });
});

test.describe('A11y', () => {
  test('Axe Validation Test', async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    const initialResults = await new AxeBuilder({ page })
      .include('[role="dialog"]')
      .analyze();

    expect(initialResults.violations).toEqual([]);

    await d.openModal();

    const afterClickResults = await new AxeBuilder({ page })
      .include('[role="dialog"]')
      .analyze();

    expect(afterClickResults.violations).toEqual([]);
  });

  test(`GIVEN a modal
        WHEN the modal is rendered
        THEN it should have an accessible name`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.openModal();

    const titleId = await d.getTitle().getAttribute('id');

    await expect(d.getModal()).toHaveAttribute('aria-labelledby', `${titleId}`);
  });

  test(`GIVEN a modal
        WHEN an optional description is added
        THEN the modal's aria-describedby should point to the description`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.openModal();

    const descriptionId = await d.getDescription().getAttribute('id');

    await expect(d.getModal()).toHaveAttribute('aria-describedby', `${descriptionId}`);
  });
});
