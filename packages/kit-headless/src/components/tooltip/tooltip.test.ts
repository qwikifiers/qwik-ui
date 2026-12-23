import { expect, test, type Page } from '@playwright/test';
import { createTooltipDriver } from './tooltip.driver';
import { assertBoundingBoxExists } from '../../utils/test-utils';

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/tooltip/${exampleName}`);

  const driver = createTooltipDriver(page);

  return {
    driver,
  };
}

test('@Visual diff', async ({ page }) => {
  const { driver: d } = await setup(page, 'basic');
  await expect(page).toHaveScreenshot('closed tooltip.png');

  await d.getTrigger().hover();

  await expect(page).toHaveScreenshot('opened tooltip.png');
});

test.describe('Mouse Behavior', () => {
  test(`GIVEN a closed tooltip
        WHEN hovering over the trigger
        THEN the tooltip should open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'basic');
    await expect(d.getTooltip()).toBeHidden();

    await d.getTrigger().hover();

    await expect(d.getTooltip()).toBeVisible();
  });

  test.describe('GIVEN an open tooltip', () => {
    test(`WHEN moving the mouse away from the trigger
          THEN the tooltip should close`, async ({ page }) => {
      const { driver: d } = await setup(page, 'basic');

      await d.getTrigger().hover();
      await expect(d.getTooltip()).toBeVisible();

      await page.mouse.move(0, 0);
      await expect(d.getTooltip()).toBeHidden();
    });

    test(`WHEN clicking on the trigger
          THEN the tooltip should close`, async ({ page }) => {
      const { driver: d } = await setup(page, 'basic');

      await d.getTrigger().hover();
      await expect(d.getTooltip()).toBeVisible();

      await d.getTrigger().click();
      await expect(d.getTooltip()).toBeHidden();
    });
  });
});

test.describe('Touch Behavior', () => {
  test.use({ hasTouch: true });

  test.describe('GIVEN a closed tooltip', () => {
    test(`WHEN tapping the trigger
          THEN the tooltip should open and stay open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'basic');

      await d.getTrigger().tap();

      await expect(d.getTooltip()).toBeVisible();
      await page.waitForTimeout(500);
      await expect(d.getTooltip()).toBeVisible();
    });

    test(`WHEN tapping the trigger, then elsewhere, then the trigger again
          THEN the tooltip should open, close, then open and stay open`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'basic');
      await d.getTrigger().tap();
      await expect(d.getTooltip()).toBeVisible();
      await page.touchscreen.tap(300, 600);
      await expect(d.getTooltip()).toBeHidden();

      await d.getTrigger().tap();

      await expect(d.getTooltip()).toBeVisible();
      await page.waitForTimeout(500);
      await expect(d.getTooltip()).toBeVisible();
    });
  });

  test(`GIVEN a tooltip opened with a tap
        WHEN tapping the trigger again
        THEN the tooltip should close`, async ({ page }) => {
    const { driver: d } = await setup(page, 'basic');
    await d.getTrigger().tap();
    await expect(d.getTooltip()).toBeVisible();

    await d.getTrigger().tap();

    await expect(d.getTooltip()).toBeHidden();
  });

  test(`GIVEN a tooltip opened with a tap
        WHEN the browser then says the mouse left, as Chrome does on touch laptops
        THEN the tooltip should stay open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'basic');
    await d.getTrigger().tap();
    await expect(d.getTooltip()).toBeVisible();

    await d.getTrigger().dispatchEvent('mouseleave');
    await page.waitForTimeout(500);

    await expect(d.getTooltip()).toBeVisible();
  });

  test(`GIVEN a tooltip opened with a tap
        WHEN tapping an empty spot on an iPhone, which sends no mouse or focus event
        THEN the tooltip should close`, async ({ page }) => {
    const { driver: d } = await setup(page, 'basic');
    await d.getTrigger().tap();
    await expect(d.getTooltip()).toBeVisible();

    await page.locator('body').dispatchEvent('pointerdown', { pointerType: 'touch' });

    await expect(d.getTooltip()).toBeHidden();
  });

  test(`GIVEN a closed tooltip
        WHEN tapping the trigger on an iPhone that still counts it as hovered, which sends no mouse or focus event
        THEN the tooltip should open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'basic');

    await d.getTrigger().dispatchEvent('pointerdown', { pointerType: 'touch' });
    await d.getTrigger().dispatchEvent('click');

    await expect(d.getTooltip()).toBeVisible();
  });

  test(`GIVEN a tooltip with delayDuration set to 1000ms
        WHEN tapping the trigger
        THEN the tooltip should show once the delay ends`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-delay');

    await d.getTrigger().tap();
    await page.waitForTimeout(500);
    await expect(d.getTooltip()).toBeHidden();

    await expect(d.getTooltip()).toBeVisible();
  });
});

test.describe('Keyboard Behavior', () => {
  test(`GIVEN an open tooltip
        WHEN focusing on the trigger and pressing the 'Escape' key
        THEN the tooltip should close`, async ({ page }) => {
    const { driver: d } = await setup(page, 'basic');
    await expect(d.getTooltip()).toBeHidden();

    await d.getTrigger().focus();
    await expect(d.getTooltip()).toBeVisible();

    await d.getTrigger().press('Escape');
    await expect(d.getTooltip()).not.toBeVisible();
  });

  test(`GIVEN a tooltip followed by another button
        WHEN focusing on the trigger and pressing the 'Tab' key
        THEN focus should move to the next button and the tooltip should close`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-focus');
    await d.getTrigger().focus();
    await expect(d.getTooltip()).toBeVisible();

    await page.keyboard.press('Tab');

    await expect(page.getByRole('button', { name: 'Next' })).toBeFocused();
    await expect(d.getTooltip()).toBeHidden();
  });

  test.describe('GIVEN a tooltip inside a modal', () => {
    test(`WHEN pressing Escape on the trigger
          THEN only the tooltip should close: the modal stays open`, async ({ page }) => {
      await page.goto('/headless/tooltip/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Tooltip trigger' }).focus();
      await expect(page.getByText('Tooltip content')).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(page.getByText('Tooltip content')).toBeHidden();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test(`WHEN pressing Escape while the hovered tooltip shows
          THEN only the tooltip should close: the modal stays open`, async ({ page }) => {
      await page.goto('/headless/tooltip/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Other button' }).focus();
      await page.getByRole('button', { name: 'Tooltip trigger' }).hover();
      await expect(page.getByText('Tooltip content')).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(page.getByText('Tooltip content')).toBeHidden();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test(`WHEN pressing Escape a second time
          THEN the modal should close`, async ({ page }) => {
      await page.goto('/headless/tooltip/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.getByRole('button', { name: 'Tooltip trigger' }).focus();
      await expect(page.getByText('Tooltip content')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByText('Tooltip content')).toBeHidden();

      await page.keyboard.press('Escape');

      await expect(page.getByRole('dialog')).toBeHidden();
    });
  });
});

test.describe('Delay', () => {
  test.describe('GIVEN a tooltip with delayDuration set to 1000ms', () => {
    test(`WHEN hovering over the trigger
          THEN the tooltip should still be hidden half a second later, then show`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-delay');

      await d.getTrigger().hover();
      await page.waitForTimeout(500);

      await expect(d.getTooltip()).toBeHidden();
      await expect(d.getTooltip()).toBeVisible();
    });

    test(`WHEN the mouse leaves the trigger 500ms into the delay
          THEN the tooltip should be hidden a second later`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-delay');
      await d.getTrigger().hover();
      await page.waitForTimeout(500);

      await page.mouse.move(0, 0);
      await page.waitForTimeout(1000);

      await expect(d.getTooltip()).toBeHidden();
    });

    test(`WHEN pressing Escape right after the tooltip shows
          THEN the tooltip should close`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-delay');
      await d.getTrigger().hover();
      await expect(d.getTooltip()).toBeVisible();

      await page.keyboard.press('Escape');

      await expect(d.getTooltip()).toBeHidden();
    });
  });
});

test.describe('Placement and Positioning', () => {
  test(`GIVEN a tooltip with placement set to top
    WHEN hovering over the trigger
    THEN the tooltip should appear at the top of the trigger`, async ({ page }) => {
    const { driver: d } = await setup(page, 'placement');

    const placement = 'top';
    await d.selectOption(placement);

    const tooltip = d.getTooltip();
    const trigger = d.getTrigger();

    await trigger.hover();

    await expect(tooltip).toBeVisible();

    await d.validateTooltipPosition(placement);
  });

  test(`GIVEN a tooltip with placement set to right
    WHEN hovering over the trigger
    THEN the tooltip should appear at the right of the trigger`, async ({ page }) => {
    const { driver: d } = await setup(page, 'placement');

    const placement = 'right';
    await d.selectOption(placement);

    const tooltip = d.getTooltip();
    const trigger = d.getTrigger();

    await trigger.hover();

    await expect(tooltip).toBeVisible();

    await d.validateTooltipPosition(placement);
  });

  test(`GIVEN a tooltip with placement set to bottom
    WHEN hovering over the trigger
    THEN the tooltip should appear at the bottom of the trigger`, async ({ page }) => {
    const { driver: d } = await setup(page, 'placement');

    const placement = 'bottom';
    await d.selectOption(placement);

    const tooltip = d.getTooltip();
    const trigger = d.getTrigger();

    await trigger.hover();

    await expect(tooltip).toBeVisible();

    await d.validateTooltipPosition(placement);
  });

  test(`GIVEN a tooltip with placement set to left
    WHEN hovering over the trigger
    THEN the tooltip should appear at the left of the trigger`, async ({ page }) => {
    const { driver: d } = await setup(page, 'placement');

    const placement = 'left';
    await d.selectOption(placement);

    const tooltip = d.getTooltip();
    const trigger = d.getTrigger();

    await trigger.hover();

    await expect(tooltip).toBeVisible();

    await d.validateTooltipPosition(placement);
  });

  test(`GIVEN a tooltip with a gutter configured
        WHEN opening the tooltip
        THEN the tooltip should be spaced correctly from the trigger`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'gutter');

    const tooltip = d.getTooltip();
    const trigger = d.getTrigger();

    await trigger.hover();
    await expect(tooltip).toBeVisible();

    const tooltipBoundingBox = await tooltip.boundingBox();
    const triggerBoundingBox = await trigger.boundingBox();

    assertBoundingBoxExists(tooltipBoundingBox);
    assertBoundingBoxExists(triggerBoundingBox);

    const gutterSpace = triggerBoundingBox.y - tooltipBoundingBox.y;
    expect(gutterSpace).toBe(44);
  });

  test(`GIVEN a tooltip with flip configured
        WHEN scrolling the page
        THEN the tooltip should flip to the opposite end once space runs out`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'flip');

    const tooltip = d.getTooltip();
    const trigger = d.getTrigger();

    async function calculateYDiff() {
      const tooltipBoundingBox = await tooltip.boundingBox();
      const triggerBoundingBox = await trigger.boundingBox();

      assertBoundingBoxExists(tooltipBoundingBox);
      assertBoundingBoxExists(triggerBoundingBox);

      return tooltipBoundingBox.y - triggerBoundingBox.y;
    }

    // Introduce artificial spacing
    await trigger.evaluate((element) => (element.style.marginTop = '2000px'));
    await trigger.evaluate((element) => (element.style.marginBottom = '1000px'));

    await trigger.hover();
    await expect(tooltip).toBeVisible();

    let yDiff = await calculateYDiff();
    expect(yDiff).toBeLessThan(0);

    await page.evaluate(() => window.scrollBy(0, 340));

    await page.waitForTimeout(1000);

    await trigger.hover();
    await expect(tooltip).toBeVisible();

    yDiff = await calculateYDiff();
    expect(yDiff).toBeGreaterThan(0);
  });

  test(`GIVEN a tooltip with shift and its trigger at the edge of the window
        WHEN hovering over the trigger
        THEN the tooltip should stay inside the window`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-floating-options');

    await d.getTrigger().hover();
    await expect(d.getTooltip()).toBeVisible();

    await expect
      .poll(async () => (await d.getTooltip().boundingBox())?.x)
      .toBeGreaterThanOrEqual(0);
  });

  test(`GIVEN a tooltip with the fixed strategy
        WHEN hovering over the trigger
        THEN the tooltip should be positioned fixed`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-floating-options');

    await d.getTrigger().hover();

    await expect(d.getTooltip()).toHaveCSS('position', 'fixed');
  });
});

test.describe('Tooltip Animations', () => {
  test(`GIVEN a tooltip with an animation
        WHEN hovering over the trigger
        THEN the tooltip should open with an animation`, async ({ page }) => {
    const { driver: d } = await setup(page, 'animation');
    const tooltip = d.getTooltip();
    const trigger = d.getTrigger();

    await trigger.hover();
    await expect(tooltip).toBeHidden();

    // Wait for the duration of the animation (e.g., 500ms)
    await page.waitForTimeout(500);

    await expect(tooltip).toBeVisible();
  });

  test(`GIVEN an open tooltip with an animation
        WHEN moving the mouse away from the trigger
        THEN the tooltip should close with an animation`, async ({ page }) => {
    test.fail();
    const { driver: d } = await setup(page, 'test-exit-animation');
    const tooltip = d.getTooltip();
    const trigger = d.getTrigger();

    await trigger.hover();
    await expect(tooltip).toBeVisible();

    await page.mouse.move(0, 0);
    await expect(tooltip).toHaveAttribute('data-closed');

    await expect(tooltip).toBeVisible();
    await expect(tooltip).toBeHidden();
  });
});

test.describe('Styling', () => {
  test(`GIVEN a tooltip
        WHEN hovering over the trigger and then moving the mouse away
        THEN the panel should have data-open while the tooltip shows and data-closed once it closes`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'basic');
    await d.getTrigger().hover();
    await expect(d.getTooltip()).toHaveAttribute('data-open');

    await page.mouse.move(0, 0);

    await expect(d.getTooltip()).toHaveAttribute('data-closed');
    await expect(d.getTooltip()).not.toHaveAttribute('data-open');
  });
});

test.describe('Tooltip Events', () => {
  test.describe('GIVEN a tooltip with onOpenChange$ configured', () => {
    test(`WHEN hovering over the trigger
          THEN the text should say "The tooltip is open"`, async ({ page }) => {
      const { driver: d } = await setup(page, 'onChange');
      const tooltip = d.getTooltip();
      const trigger = d.getTrigger();

      await expect(d.getOnChangeVerificationText('closed')).toBeVisible();

      await trigger.hover();
      await expect(tooltip).toBeVisible();

      await expect(d.getOnChangeVerificationText('open')).toBeVisible();
    });

    test(`WHEN hovering over the trigger and then moving the mouse away
          THEN the text should say "The tooltip is closed"`, async ({ page }) => {
      const { driver: d } = await setup(page, 'onChange');
      await d.getTrigger().hover();
      await expect(d.getOnChangeVerificationText('open')).toBeVisible();

      await page.mouse.move(0, 0);

      await expect(d.getOnChangeVerificationText('closed')).toBeVisible();
    });
  });
});

test.describe('Accessibility', () => {
  test(`GIVEN a tooltip
        WHEN focusing on the trigger
        THEN the tooltip should describe the trigger: its description is "Tooltip content here"`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.getTrigger().focus();
    await expect(d.getTooltip()).toBeVisible();

    await expect(d.getTrigger()).toHaveAccessibleDescription('Tooltip content here');
  });
});

test.describe('Forms', () => {
  test(`GIVEN a tooltip inside a form
        WHEN clicking on the trigger
        THEN the form should not be submitted`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-form');

    await d.getTrigger().click();

    await expect(page.locator('form')).not.toHaveAttribute('data-submitted');
  });
});
