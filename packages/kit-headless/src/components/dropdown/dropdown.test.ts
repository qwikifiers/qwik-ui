/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { expect, test, type Page } from '@playwright/test';
import { createTestDriver } from './dropdown.driver';
import { centerOf, recordPressEvents, recordTimers } from '../../utils/test-utils';

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/dropdown/${exampleName}`);

  const driver = createTestDriver(page.locator('[data-qui-dropdown]'));

  return {
    driver,
  };
}

test.describe('Mouse Behavior', () => {
  test(`GIVEN a hero dropdown
        WHEN clicking on the trigger
        THEN open up the content AND aria-expanded should be true`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.getTrigger().click();

    await expect(d.getPopover()).toBeVisible();
    await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
  });

  test(`GIVEN a hero dropdown with an open content
        WHEN the trigger is clicked
        THEN close the content AND aria-expanded should be false`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.openDropdown('click');

    await d.getTrigger().click();

    await expect(d.getPopover()).toBeHidden();
    await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
  });

  test(`GIVEN a hero dropdown with an open content
        WHEN an option with close on dropdown is clicked
        THEN close the content AND aria-expanded should be false`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.openDropdown('click');

    await d.getItemAt(0).click();

    await expect(d.getPopover()).toBeHidden();
    await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
  });

  test(`GIVEN a hero dropdown with an open content
        WHEN the first checkbox item is clicked
        THEN the first checkbox item should have aria-checked`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.openDropdown('click');

    await d.getItemAt(3).click();

    await expect(d.getItemAt(3)).toHaveAttribute('aria-checked', 'true');
  });

  test(`GIVEN a hero dropdown with an open content
        WHEN the first option of the radio group is clicked
        THEN the first option should have aria-checked`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.openDropdown('click');

    await d.getItemAt(5).click();

    await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'true');
  });

  test(`GIVEN a hero dropdown with an open content
    WHEN the second option of the radio group is clicked
    THEN the first option should have aria-checked equal to false`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.openDropdown('click');

    await d.getItemAt(6).click();

    await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'false');
    await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'true');
  });

  test(`GIVEN a hero dropdown with an open content
        WHEN clicking on the group label
        THEN the content should remain open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.openDropdown('click');

    const label = d.getRoot().getByRole('group').locator('span');

    await expect(label).toBeVisible();
    await label.click();
    await expect(d.getPopover()).toBeVisible();
  });
});

test.describe('Keyboard Behavior', () => {
  test.describe('dropdown open / close', () => {
    test(`GIVEN a hero dropdown
    WHEN focusing the trigger and hitting enter
    THEN open up the dropdown AND aria-expanded should be true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().focus();
      await d.getTrigger().press('Enter');

      await expect(d.getPopover()).toBeVisible();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
    });

    test(`GIVEN a hero dropdown
        WHEN pressing the space key
        THEN open up the content AND aria-expanded should be true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().focus();
      await d.getTrigger().press('Space');

      await expect(d.getPopover()).toBeVisible();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
    });

    test(`GIVEN a hero dropdown
        WHEN pressing the down arrow key
        THEN open up the content AND aria-expanded should be true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().focus();
      await d.getTrigger().press('ArrowDown');
      await expect(d.getPopover()).toBeVisible();
    });

    test(`GIVEN a hero dropdown
      WHEN pressing the up arrow key
      THEN open up the content AND aria-expanded should be true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().focus();
      await d.getTrigger().press('ArrowUp');
      await expect(d.getPopover()).toBeVisible();
    });

    test(`GIVEN a hero dropdown with an opened content
        WHEN pressing the escape key
        THEN the content should close
        AND aria-expanded should be false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await page.keyboard.press('Escape');

      await expect(d.getPopover()).toBeHidden();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    test(`GIVEN a hero dropdown with an opened content
          WHEN focusing something outside of the hero dropdown's trigger
          THEN the content should close
          AND aria-expanded should be false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Enter');

      await page.keyboard.press('Tab');

      await expect(d.getPopover()).toBeHidden();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    test('Escape on an item of a dropdown inside a modal closes only the menu: the modal stays open', async ({
      page,
    }) => {
      await page.goto('/headless/dropdown/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const d = createTestDriver(page.getByRole('dialog'));
      await d.openDropdown('Enter');
      await expect(d.getHighlightedItem()).toBeFocused();

      await page.keyboard.press('Escape');

      await expect(d.getPopover()).toBeHidden();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('Escape on the trigger of an open dropdown inside a modal closes only the menu', async ({
      page,
    }) => {
      await page.goto('/headless/dropdown/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const d = createTestDriver(page.getByRole('dialog'));
      await d.openDropdown('click');
      await d.getTrigger().focus();

      await page.keyboard.press('Escape');

      await expect(d.getPopover()).toBeHidden();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('a second Escape closes the modal around the dropdown', async ({ page }) => {
      await page.goto('/headless/dropdown/test-in-modal');
      await page.getByRole('button', { name: 'Open modal' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const d = createTestDriver(page.getByRole('dialog'));
      await d.openDropdown('Enter');
      await page.keyboard.press('Escape');
      await expect(d.getPopover()).toBeHidden();

      await page.keyboard.press('Escape');

      await expect(page.getByRole('dialog')).toBeHidden();
    });

    test('a key on the closed trigger leaves no timer running: one second after Shift, no 5 ms timer is still being set', async ({
      page,
    }) => {
      const countTimers = await recordTimers(page, 5);
      const { driver: d } = await setup(page, 'hero');
      await d.getTrigger().focus();

      await page.keyboard.press('Shift');
      await page.waitForTimeout(500);
      const timersAfterTheKey = await countTimers();
      await page.waitForTimeout(1000);

      expect(await countTimers()).toBe(timersAfterTheKey);
      await expect(d.getPopover()).toBeHidden();
    });

    test('Tab from the trigger of a scrolling menu opened with a click moves focus to the next field, not into the menu', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-scroll-tab');
      await d.openDropdown('click');
      await d.getTrigger().focus();

      await page.keyboard.press('Tab');

      await expect(page.getByRole('textbox', { name: 'Next field' })).toBeFocused();
    });

    test('Shift+Tab from an item of a scrolling menu opened with the keyboard moves focus back to the trigger', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-scroll-tab');
      await d.openDropdown('Enter');
      await expect(d.getHighlightedItem()).toBeFocused();

      await page.keyboard.press('Shift+Tab');

      await expect(d.getTrigger()).toBeFocused();
    });
  });

  test.describe('data-highlighted navigation', () => {
    test(`GIVEN a hero dropdown
        WHEN pressing the down arrow key
        THEN the content should be opened
        AND the first option should have data-highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().focus();
      await d.getTrigger().press('ArrowDown');
      await expect(d.getPopover()).toBeVisible();

      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
    });

    test(`GIVEN a hero dropdown
        WHEN pressing the enter key
        THEN open up the content
        AND the first option should have data-highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().focus();
      await d.getTrigger().press('Enter');
      await expect(d.getPopover()).toBeVisible();

      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
    });

    test(`GIVEN a hero dropdown
        WHEN pressing the space key
        THEN open up the content
        AND the first option should have data-highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().focus();
      await d.getTrigger().press('Space');
      await expect(d.getPopover()).toBeVisible();

      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
    });

    test(`GIVEN a hero dropdown
        WHEN pressing the up arrow
        THEN open up the content
        AND the first option should have data-highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().focus();
      await d.getTrigger().press('ArrowUp');
      await expect(d.getPopover()).toBeVisible();

      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
    });

    test(`GIVEN an open hero dropdown
        WHEN pressing the end key
        THEN the last option should have data-highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Enter');

      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('End');

      await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');
    });

    test(`GIVEN an open hero dropdown
        WHEN pressing the home key after the end key
        THEN the first option should have data-highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Enter');

      // to last index
      await d.getHighlightedItem().press('End');
      await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');

      // to first index
      await d.getHighlightedItem().press('Home');
      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
    });

    test(`GIVEN an open hero dropdown
  WHEN the first option is highlighted and the down arrow key is pressed
  THEN the second option should have data-highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Enter');

      // first index highlighted

      await expect(d.getHighlightedItem()).toHaveAttribute('data-highlighted');

      await d.getHighlightedItem().focus();
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
    });

    test(`GIVEN an open hero dropdown
  WHEN the third option is highlighted and the up arrow key is pressed
  THEN the second option should have data-highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Enter');

      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(3)).toHaveAttribute('data-highlighted');

      await d.getHighlightedItem().press('ArrowUp');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
    });

    test(`GIVEN a hero dropdown with a chosen option
          AND the down arrow key is pressed
          THEN the data-highlighted option should not change on re-open`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Enter');

      // second option highlighted
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Enter');
      await expect(d.getPopover()).toBeHidden();

      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
    });
  });

  test.describe('selecting options', () => {
    test(`GIVEN an opened hero dropdown with the first option highlighted
          WHEN the Enter key is pressed
          THEN the content should be closed and aria-expanded should be false IF the data-close-on-select attribute is present`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Enter');

      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Enter');
      await expect(d.getPopover()).toBeHidden();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    test(`GIVEN an opened hero dropdown with the first option highlighted
          WHEN the Space key is pressed
          THEN the content should be closed and aria-expanded should be false IF the data-close-on-select attribute is present`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Space');

      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      await expect(d.getItemAt(0)).toHaveAttribute('data-close-on-select');
      await d.getHighlightedItem().press('Space');
      await expect(d.getPopover()).toBeHidden();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    test(`GIVEN an open dropdown
          WHEN an option is selected
          THEN focus should go back to the trigger IF the data-close-on-select attribute is present`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Space');

      await d.getHighlightedItem().press('Enter');
      await expect(d.getTrigger()).toBeFocused();
    });

    test(`GIVEN an open dropdown with the first checkbox item is highlighted
      WHEN the Enter key is pressed
      THEN the first checkbox item should have aria-checked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Space');
      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');

      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(3)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Enter');

      await expect(d.getItemAt(3)).toHaveAttribute('aria-checked', 'true');
    });

    test(`GIVEN an open dropdown with the first checkbox item is highlighted
      WHEN the Space key is pressed
      THEN the first checkbox item should have aria-checked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Space');
      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');

      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(3)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Space');

      await expect(d.getItemAt(3)).toHaveAttribute('aria-checked', 'true');
    });

    test(`GIVEN an open dropdown with the first radio group item is highlighted
      WHEN the Enter key is pressed
      THEN the first radio group item should have aria-checked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await d.getItemAt(5).click();
      await d.getHighlightedItem().press('End');
      await expect(d.getItemAt(6)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('ArrowUp');
      await expect(d.getItemAt(5)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Enter');

      await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'true');
    });

    test(`GIVEN an open dropdown with the first radio group item is highlighted
      WHEN the Space key is pressed
      THEN the first radio group item should have aria-checked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await d.getItemAt(5).click();
      await d.getHighlightedItem().press('End');
      await expect(d.getItemAt(6)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('ArrowUp');
      await expect(d.getItemAt(5)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Space');

      await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'true');
    });

    test(`GIVEN an open dropdown with the second radio group item is highlighted
      WHEN the Enter key is pressed
      THEN the second radio group item should have aria-checked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await d.getItemAt(5).click();
      await d.getHighlightedItem().press('End');
      await expect(d.getItemAt(6)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Enter');

      await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'false');
      await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'true');
    });

    test(`GIVEN an open dropdown with the second radio group item is highlighted
      WHEN the Space key is pressed
      THEN the second radio group item should have aria-checked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await d.getItemAt(5).click();
      await d.getHighlightedItem().press('End');
      await expect(d.getItemAt(6)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Space');

      await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'false');
      await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'true');
    });
  });
});

test.describe('Disabled', () => {
  test(`GIVEN an open dropdown with the third option disabled    
        THEN It should have aria-disabled`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.openDropdown('Enter');
    await expect(d.getItemAt(2)).toBeDisabled();
  });

  test(`GIVEN an open dropdown 
    WHEN the third option disabled    
    THEN the fourth option should have data-highlighted after pressing Arrow Down two times`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.openDropdown('Enter');
    await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
    await page.keyboard.press('ArrowDown');
    await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
    await page.keyboard.press('ArrowDown');

    await expect(d.getItemAt(2)).toBeDisabled();
    await expect(d.getItemAt(3)).toHaveAttribute('data-highlighted');
  });
});

test.describe('Props', () => {
  test('a menu with the fixed strategy is positioned fixed', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-floating-options');

    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();

    await expect(d.getPopover()).toHaveCSS('position', 'fixed');
    await expect(d.getPopover()).not.toHaveAttribute('strategy');
  });
});

test.describe('Modal', () => {
  test('by default, the press that closes the menu reaches the button it lands on', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-modal?modal=off');
    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();
    const outside = page.getByTestId('outside');
    const seenEvents = await recordPressEvents(outside);
    const { x, y } = await centerOf(outside);

    await page.mouse.click(x, y);

    await expect(d.getPopover()).toBeHidden();
    await expect(outside).toHaveText('outside clicks: 1');
    expect(await seenEvents()).toContain('click');
  });

  test('with modal, the press that closes the menu does not reach the button it lands on', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-modal');
    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();
    const outside = page.getByTestId('outside');
    const seenEvents = await recordPressEvents(outside);
    const { x, y } = await centerOf(outside);

    await page.mouse.click(x, y);

    await expect(d.getPopover()).toBeHidden();
    expect(await seenEvents()).toEqual([]);
    await expect(outside).toHaveText('outside clicks: 0');
  });

  test('with modal, an outside button is not hovered while the menu is open', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-modal');
    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();
    const outside = page.getByTestId('outside');
    const { x, y } = await centerOf(outside);

    await page.mouse.move(x, y);

    expect(await outside.evaluate((button) => button.matches(':hover'))).toBe(false);
  });

  test('by default, an outside button stays exposed to screen readers while the menu is open', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-modal?modal=off');
    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();

    await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveCount(1);
  });

  test('with modal, an outside button is hidden from screen readers while the menu is open', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-modal');
    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();
    await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveCount(0);

    await d.getTrigger().click();
    await expect(d.getPopover()).toBeHidden();

    await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveCount(1);
  });

  test('with modal, the page does not scroll while the menu is open', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-modal');
    await expect(page.locator('body')).toHaveCSS('overflow', 'visible');

    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

    await d.getTrigger().click();
    await expect(d.getPopover()).toBeHidden();
    await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
  });

  test('with modal, a click on the trigger still closes the menu', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-modal');
    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();

    await d.getTrigger().click();

    await expect(d.getPopover()).toBeHidden();
  });

  test('with modal, a click on an item still runs it', async ({ page }) => {
    const { driver: d } = await setup(page, 'test-modal');
    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();

    await d.getItemAt(0).click();

    await expect(page.getByTestId('item-clicks')).toHaveText('item clicks: 1');
  });

  test.describe('touch', () => {
    test.use({ hasTouch: true });

    test('with modal, a tap outside only closes the menu', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-modal');
      await d.getTrigger().tap();
      await expect(d.getPopover()).toBeVisible();
      const outside = page.getByTestId('outside');
      const seenEvents = await recordPressEvents(outside);
      const { x, y } = await centerOf(outside);

      await page.touchscreen.tap(x, y);

      await expect(d.getPopover()).toBeHidden();
      expect(await seenEvents()).toEqual([]);
      await expect(outside).toHaveText('outside clicks: 0');
    });
  });
});
