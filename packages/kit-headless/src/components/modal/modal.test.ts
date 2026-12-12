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

test.describe('Mouse Behavior', () => {
  openCloseExamples.forEach((example) => {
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

  test(`GIVEN an open modal whose closeOnBackdropClick is false
        WHEN clicking the backdrop
        THEN leave the modal open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'backdrop-close');
    await d.getTrigger().click();
    await expect(d.getModal()).toBeVisible();

    await page.mouse.click(0, 0);
    await page.waitForTimeout(500);

    await expect(d.getModal()).toBeVisible();
  });
});

test.describe('Keyboard Behavior', () => {
  openCloseExamples.forEach((example) => {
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

test.describe('Scroll locking', () => {
  test.describe('GIVEN a modal', () => {
    test(`WHEN the modal is opened
          THEN the body should have overflow hidden`, async ({ page }) => {
      const { driver: d } = await setup(page, 'scroll-lock');

      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');

      await d.openModal();

      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    });

    test(`WHEN navigating to another page in SPA
          THEN the body should not have overflow hidden`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-spa-scroll');

      await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');

      await d.openModal();

      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

      await page.click('[q\\:link]');

      await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    });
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

  test.describe('GIVEN two open modals, one nested inside the other', () => {
    test(`WHEN the second modal is opened
          THEN the page's scrollbar should remain hidden`, async ({ page }) => {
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

    test(`WHEN the nested modal's backdrop is clicked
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

    test(`WHEN the nested modal closes and its root modal stays open
          THEN the page stays locked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'nested');
      await d.openModal();
      await page.getByRole('button', { name: 'Nested Modal Trigger' }).click();
      await expect(page.getByRole('dialog').nth(1)).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(page.getByText('Nested Modal Content')).toBeHidden();
      await expect(d.getModal()).toBeVisible();

      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    });

    test(`WHEN both modals are closed
          THEN the page unlocks`, async ({ page }) => {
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
  });

  test.describe('GIVEN two open sibling modals', () => {
    test(`WHEN one of them closes
          THEN the page stays locked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-siblings');
      await d.getTrigger().click();
      await page.getByRole('button', { name: 'Open second' }).click();
      await expect(page.getByRole('dialog', { name: 'Second' })).toBeVisible();

      await page.getByRole('button', { name: 'Close second' }).click();
      await expect(page.getByRole('dialog', { name: 'Second' })).toBeHidden();

      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    });

    test(`WHEN both modals are closed
          THEN the page unlocks`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-siblings');
      await d.getTrigger().click();
      await page.getByRole('button', { name: 'Open second' }).click();
      await page.getByRole('button', { name: 'Close second' }).click();
      await expect(page.getByRole('dialog', { name: 'Second' })).toBeHidden();

      await page.getByRole('button', { name: 'Close first' }).click();
      await expect(page.getByRole('dialog', { name: 'First' })).toBeHidden();

      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
    });
  });

  test(`GIVEN a modal popover inside an open modal
        WHEN the popover closes
        THEN the page stays locked`, async ({ page }) => {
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
  test.describe('GIVEN two open modals, one nested inside the other', () => {
    test(`WHEN the second modal's backdrop is clicked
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

    test(`WHEN the enter key is pressed on the nested modal trigger
          THEN the second modal should be opened`, async ({ page }) => {
      const { driver: d } = await setup(page, 'nested');

      await d.openModal();
      const insideButton = page.getByRole('button', { name: 'Nested Modal Trigger' });

      await insideButton.press('Enter');

      await expect(page.getByRole('dialog').nth(1)).toBeVisible();
    });

    test(`WHEN the escape key is pressed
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
});

test.describe('Callbacks', () => {
  test.describe('GIVEN a modal with bind:show defaulting to false', () => {
    test(`WHEN the page loads
          THEN onClose$ should NOT be called`, async ({ page }) => {
      await setup(page, 'test-callbacks');

      await expect(page.getByTestId('close-count')).toHaveText('onClose count: 0');
    });

    test(`WHEN the page loads
          THEN onShow$ should NOT be called`, async ({ page }) => {
      await setup(page, 'test-callbacks');

      await expect(page.getByTestId('show-count')).toHaveText('onShow count: 0');
    });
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

  test.describe('GIVEN an open modal whose onShow$ never ends', () => {
    test(`WHEN "Close" is clicked
          THEN the modal closes`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-pending-show');
      await d.getTrigger().click();
      await expect(d.getModal()).toBeVisible();

      await page.getByRole('button', { name: 'Close' }).click();

      await expect(d.getModal()).toBeHidden();
    });

    test(`WHEN the counter in the modal is clicked
          THEN the page keeps updating: the counter shows "clicks: 1"`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-pending-show');
      await d.getTrigger().click();
      await expect(d.getModal()).toBeVisible();

      await page.getByRole('button', { name: 'clicks: 0' }).click();

      await expect(page.getByRole('button', { name: 'clicks: 1' })).toBeVisible();
    });
  });
});

test.describe('Initially open', () => {
  test.describe('GIVEN a modal whose bind:show starts true', () => {
    test(`WHEN the page loads
          THEN the modal is open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-open-on-load');

      await expect(d.getModal()).toBeVisible();
    });

    test(`WHEN the page loads
          THEN it locks the page scroll`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-open-on-load');
      await expect(d.getModal()).toBeVisible();

      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    });

    test(`WHEN "Close" is clicked
          THEN the modal closes`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-open-on-load');
      await expect(d.getModal()).toBeVisible();

      await page.getByRole('button', { name: 'Close' }).click();

      await expect(d.getModal()).toBeHidden();
    });

    test(`WHEN the page loads
          THEN onShow$ runs once, in the browser`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-open-on-load');
      await expect(d.getModal()).toBeVisible();

      await expect(page.getByTestId('show-count')).toHaveText('onShow count: 1');
      await expect(page.getByTestId('shown-on')).toHaveText('onShow ran on: the browser');
    });
  });

  test(`GIVEN a modal whose bind:show is true
        WHEN it mounts in the browser
        THEN it is open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-open-on-mount');

    await page.getByRole('button', { name: 'Mount Modal' }).click();

    await expect(d.getModal()).toBeVisible();
  });
});

test.describe('Closing', () => {
  test.describe('GIVEN an open modal whose onClose$ unmounts it', () => {
    test(`WHEN it is closed
          THEN onClose$ runs after the dialog has closed`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-unmount-on-close');
      await d.openModal();

      await page.getByRole('button', { name: 'Close' }).click();

      await expect(page.getByTestId('dialog-state')).toHaveText(
        'dialog on close: closed',
      );
    });

    test(`WHEN it is closed
          THEN the page is usable`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-unmount-on-close');
      await d.openModal();

      await page.getByRole('button', { name: 'Close' }).click();
      await expect(page.getByTestId('dialog-state')).toHaveText(
        'dialog on close: closed',
      );

      await page.getByRole('button', { name: /outside clicks/ }).click();
      await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveText(
        'outside clicks: 1',
      );
      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
    });
  });

  test(`GIVEN a Modal.Close with its own onClick$
        WHEN it is clicked
        THEN it runs its onClick$ and still closes the modal`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-close-buttons');
    await d.openModal();

    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByTestId('saves')).toHaveText('saves: 1');
    await expect(d.getModal()).toBeHidden();
  });

  test(`GIVEN an open modal that has no bind:show
        WHEN Modal.Close is clicked
        THEN the modal closes`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-close-buttons');
    await d.openModal();

    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(d.getModal()).toBeHidden();
  });

  test.describe('GIVEN a closing modal', () => {
    test(`WHEN Save is clicked again during the exit animation
          THEN it ignores the click: Save's onClick$ runs only once`, async ({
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

    test(`WHEN it is reopened during its closing animation
          THEN it stays open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-reopen');
      await d.openModal();
      await expect(d.getModal()).toHaveAttribute('data-open');

      await page.getByRole('button', { name: 'Close and reopen' }).click();
      await expect(page.getByTestId('show-count')).toHaveText('onShow count: 2');
      await page.waitForTimeout(500);

      await expect(d.getModal()).toBeVisible();
      await expect(page.getByTestId('close-count')).toHaveText('onClose count: 0');
    });

    test(`WHEN it is reopened from onClose$
          THEN it stays open and onClose$ runs once`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-reopen');
      await d.openModal();
      await expect(d.getModal()).toHaveAttribute('data-open');

      await page
        .getByRole('button', { name: 'Close, then reopen from onClose$' })
        .click();
      await expect(page.getByTestId('show-count')).toHaveText('onShow count: 2');
      await page.waitForTimeout(500);

      await expect(d.getModal()).toBeVisible();
      await expect(page.getByTestId('close-count')).toHaveText('onClose count: 1');
    });

    test(`WHEN it is reopened before its closing code has loaded
          THEN it stays open`, async ({ page }) => {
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
  });

  test(`GIVEN a panel with an animation duration but no animation
        WHEN "Close" is clicked
        THEN the modal closes`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const { driver: d } = await setup(page, 'test-reduced-motion');
    await d.openModal();

    await page.getByRole('button', { name: 'Close' }).click();

    await expect(d.getModal()).toBeHidden();
  });

  test.describe('a close the browser makes', () => {
    const blurFocus = (page: Page) =>
      page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

    test.describe('GIVEN an open modal', () => {
      test(`WHEN dialog.close() is called from code
            THEN bind:show turns false and onClose$ runs once`, async ({ page }) => {
        const { driver: d } = await setup(page, 'test-native-close');
        await d.openModal();

        await d.getModal().evaluate((dialog: HTMLDialogElement) => dialog.close());

        await expect(page.getByTestId('is-open')).toHaveText('bind:show: false');
        await expect(page.getByTestId('close-count')).toHaveText('onClose count: 1');
      });

      test(`WHEN Escape is pressed with focus outside the dialog
            THEN the modal closes, bind:show turns false and onClose$ runs once`, async ({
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

      test(`WHEN Escape is pressed with focus outside the dialog
            THEN the exit animation still plays: the dialog stays open with data-closing until the animation ends`, async ({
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
        await expect(page.locator('dialog')).toHaveAttribute(
          'data-closing-while-open',
          '',
        );
      });

      test(`WHEN dialog.close() is called from code
            THEN the page scrolls again: body overflow goes back to visible`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-native-close');
        await d.openModal();
        await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

        await d.getModal().evaluate((dialog: HTMLDialogElement) => dialog.close());

        await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
      });

      test(`WHEN the browser closes it and the trigger is clicked once
            THEN the modal opens again: the onShow$ count goes from 1 to 2`, async ({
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

      test(`WHEN the modal starts the close itself, from its Close button
            THEN onClose$ runs once`, async ({ page }) => {
        const { driver: d } = await setup(page, 'test-native-close');
        await d.openModal();

        await page.getByRole('button', { name: 'Close' }).click();
        await expect(d.getModal()).toBeHidden();
        await page.waitForTimeout(500);

        await expect(page.getByTestId('close-count')).toHaveText('onClose count: 1');
      });

      test(`WHEN dialog.close() is called from code
            THEN an onClose$ given to Modal.Panel still runs: the panel counts one close event`, async ({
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
});

test.describe('Styles', () => {
  test.describe('GIVEN a panel laid out with flex', () => {
    test(`WHEN the modal is closed
          THEN the panel stays hidden`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-flex-panel');

      await expect(d.getTrigger()).toBeVisible();
      await expect(page.locator('dialog')).toBeHidden();
    });

    test(`WHEN the modal is opened
          THEN the panel shows`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-flex-panel');

      await d.openModal();

      await expect(d.getModal()).toHaveCSS('display', 'flex');
    });
  });

  test(`GIVEN an app that declares the layer order
        WHEN the modal is opened
        THEN a max-width utility applies to the panel`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-layer-order');

    await d.openModal();

    await expect(d.getModal()).toHaveCSS('max-width', '448px');
  });

  test(`GIVEN an open modal with a transition running on a button inside it
        WHEN "Close" is clicked
        THEN the modal closes`, async ({ page }) => {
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

  test.describe('GIVEN a modal', () => {
    test(`WHEN the modal is rendered
          THEN it should have an accessible name`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openModal();

      const titleId = await d.getTitle().getAttribute('id');

      await expect(d.getModal()).toHaveAttribute('aria-labelledby', `${titleId}`);
    });

    test(`WHEN an optional description is added
          THEN the modal's aria-describedby should point to the description`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openModal();

      const descriptionId = await d.getDescription().getAttribute('id');

      await expect(d.getModal()).toHaveAttribute('aria-describedby', `${descriptionId}`);
    });
  });
});
