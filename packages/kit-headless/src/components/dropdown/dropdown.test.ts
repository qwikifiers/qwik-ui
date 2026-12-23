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

  test.describe('GIVEN a hero dropdown with an open content', () => {
    test(`WHEN the trigger is clicked
          THEN close the content AND aria-expanded should be false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await d.getTrigger().click();

      await expect(d.getPopover()).toBeHidden();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    test(`WHEN an item is hovered
          THEN it should be highlighted and get focus`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.openDropdown('click');

      await d.getItem('Push').hover();

      await expect(d.getItem('Push')).toHaveAttribute('data-highlighted');
      await expect(d.getItem('Push')).toBeFocused();
    });

    test(`WHEN an option with close on dropdown is clicked
          THEN close the content AND aria-expanded should be false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await d.getItemAt(0).click();

      await expect(d.getPopover()).toBeHidden();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    test(`WHEN an item is clicked
          THEN the menu should close and focus should go back to the trigger`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.openDropdown('click');

      await d.getItem('Commit').click();

      await expect(d.getPopover()).toBeHidden();
      await expect(d.getTrigger()).toBeFocused();
    });

    test(`WHEN the first checkbox item is clicked
          THEN the first checkbox item should have aria-checked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await d.getItemAt(3).click();

      await expect(d.getItemAt(3)).toHaveAttribute('aria-checked', 'true');
    });

    test(`WHEN a checkbox item is clicked twice
          THEN the first click should check it and show its check mark, and the second should clear both`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.openDropdown('click');
      const checkMark = d.getItem('Show Git Log').locator('[data-indicator]');
      await expect(checkMark).toBeHidden();

      await d.getItem('Show Git Log').click();
      await expect(d.getItem('Show Git Log')).toHaveAttribute('aria-checked', 'true');
      await expect(checkMark).toBeVisible();
      await d.getItem('Show Git Log').click();

      await expect(d.getItem('Show Git Log')).toHaveAttribute('aria-checked', 'false');
      await expect(checkMark).toBeHidden();
    });

    test(`WHEN the first option of the radio group is clicked
          THEN the first option should have aria-checked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');
      await d.getItemAt(6).click();
      await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'true');

      await d.getItemAt(5).click();

      await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'true');
      await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'false');
    });

    test(`WHEN the second option of the radio group is clicked
          THEN the first option should have aria-checked equal to false`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await d.getItemAt(6).click();

      await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'false');
      await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'true');
    });

    test(`WHEN a checkbox item and a radio item are clicked
          THEN the menu should stay open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.openDropdown('click');

      await d.getItem('Show Git Log').click();
      await expect(d.getItem('Show Git Log')).toHaveAttribute('aria-checked', 'true');
      await d.getItem('develop').click();
      await expect(d.getItem('develop')).toHaveAttribute('aria-checked', 'true');

      await expect(d.getPopover()).toBeVisible();
    });

    test(`WHEN clicking on the group label
          THEN the content should remain open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      const label = d.getRoot().getByRole('group').locator('span');

      await expect(label).toBeVisible();
      await label.click();
      await expect(d.getPopover()).toBeVisible();
    });
  });
});

test.describe('Keyboard Behavior', () => {
  test.describe('dropdown open / close', () => {
    test.describe('GIVEN a hero dropdown', () => {
      test(`WHEN focusing the trigger and hitting enter
            THEN open up the dropdown AND aria-expanded should be true`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('Enter');

        await expect(d.getPopover()).toBeVisible();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
      });

      test(`WHEN pressing the space key
            THEN open up the content AND aria-expanded should be true`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('Space');

        await expect(d.getPopover()).toBeVisible();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
      });

      test(`WHEN pressing the down arrow key
            THEN open up the content AND aria-expanded should be true`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowDown');
        await expect(d.getPopover()).toBeVisible();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
      });

      test(`WHEN pressing the up arrow key
            THEN open up the content AND aria-expanded should be true`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowUp');
        await expect(d.getPopover()).toBeVisible();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
      });

      test('WHEN a key is pressed on the closed trigger THEN no timer is left running: one second after Shift, no 5 ms timer is still being set', async ({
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
    });

    test.describe('GIVEN a hero dropdown with an opened content', () => {
      test(`WHEN pressing the escape key
            THEN the content should close
            AND aria-expanded should be false`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openDropdown('click');

        await page.keyboard.press('Escape');

        await expect(d.getPopover()).toBeHidden();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
      });

      test(`WHEN pressing the escape key on an item
            THEN the menu should close and focus should go back to the trigger`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');
        await d.openDropdown('Enter');
        await expect(d.getItem('Commit')).toBeFocused();

        await page.keyboard.press('Escape');

        await expect(d.getPopover()).toBeHidden();
        await expect(d.getTrigger()).toBeFocused();
      });

      test(`WHEN focusing something outside of the hero dropdown's trigger
            THEN the content should close
            AND aria-expanded should be false`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openDropdown('Enter');

        await page.keyboard.press('Tab');

        await expect(d.getPopover()).toBeHidden();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
      });
    });

    test.describe('GIVEN a dropdown inside a modal', () => {
      test('WHEN Escape is pressed on an item THEN it closes only the menu: the modal stays open', async ({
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

      test('WHEN Escape is pressed on an item THEN focus goes back to the trigger, inside the modal', async ({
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
        await expect(d.getTrigger()).toBeFocused();
      });

      test('WHEN an item is clicked THEN focus goes back to the trigger, inside the modal', async ({
        page,
      }) => {
        await page.goto('/headless/dropdown/test-in-modal');
        await page.getByRole('button', { name: 'Open modal' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        const d = createTestDriver(page.getByRole('dialog'));
        await d.openDropdown('click');

        await page.getByRole('menuitem', { name: 'Edit' }).click();

        await expect(d.getPopover()).toBeHidden();
        await expect(d.getTrigger()).toBeFocused();
      });

      test('WHEN Escape is pressed on the trigger of an open dropdown THEN it closes only the menu', async ({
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

      test('WHEN a second Escape is pressed THEN it closes the modal around the dropdown', async ({
        page,
      }) => {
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
    });

    test.describe('GIVEN a scrolling menu', () => {
      test('WHEN it is opened with a click and Tab is pressed on the trigger THEN focus moves to the next field, not into the menu', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-scroll-tab');
        await d.openDropdown('click');
        await d.getTrigger().focus();

        await page.keyboard.press('Tab');

        await expect(page.getByRole('textbox', { name: 'Next field' })).toBeFocused();
      });

      test('WHEN it is opened with the keyboard and Shift+Tab is pressed on an item THEN focus moves back to the trigger', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-scroll-tab');
        await d.openDropdown('Enter');
        await expect(d.getHighlightedItem()).toBeFocused();

        await page.keyboard.press('Shift+Tab');

        await expect(d.getTrigger()).toBeFocused();
      });
    });

    test.describe('GIVEN a menu with checkbox items', () => {
      test('WHEN it is opened with a click and Tab is pressed on the trigger THEN focus moves to the next field, not into the menu', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-checkbox-tab');
        await d.openDropdown('click');
        await d.getTrigger().focus();

        await page.keyboard.press('Tab');

        await expect(page.getByRole('textbox', { name: 'Next field' })).toBeFocused();
      });

      test('WHEN it is opened with the keyboard and Tab is pressed on an item THEN the menu closes and focus moves to the next field', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-checkbox-tab');
        await d.openDropdown('Enter');
        await expect(d.getItem('Refresh')).toBeFocused();

        await page.keyboard.press('Tab');

        await expect(d.getPopover()).toBeHidden();
        await expect(page.getByRole('textbox', { name: 'Next field' })).toBeFocused();
      });
    });
  });

  test.describe('data-highlighted navigation', () => {
    test.describe('GIVEN a hero dropdown', () => {
      test(`WHEN pressing the down arrow key
            THEN the content should be opened
            AND the first option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowDown');
        await expect(d.getPopover()).toBeVisible();

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      });

      test(`WHEN pressing the enter key
            THEN open up the content
            AND the first option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('Enter');
        await expect(d.getPopover()).toBeVisible();

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      });

      test(`WHEN pressing the space key
            THEN open up the content
            AND the first option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('Space');
        await expect(d.getPopover()).toBeVisible();

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      });

      test(`WHEN pressing the up arrow
            THEN open up the content
            AND the first option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowUp');
        await expect(d.getPopover()).toBeVisible();

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      });
    });

    test.describe('GIVEN an open hero dropdown', () => {
      test(`WHEN pressing the end key
            THEN the last option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openDropdown('Enter');

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('End');

        await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');
      });

      test(`WHEN pressing the home key after the end key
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

      test(`WHEN the first option is highlighted and the down arrow key is pressed
            THEN the second option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openDropdown('Enter');

        // first index highlighted

        await expect(d.getHighlightedItem()).toHaveAttribute('data-highlighted');

        await d.getHighlightedItem().focus();
        await d.getHighlightedItem().press('ArrowDown');
        await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      });

      test(`WHEN the down arrow key is pressed
            THEN the next item should be highlighted and get focus`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');
        await d.openDropdown('Enter');
        await expect(d.getItem('Commit')).toBeFocused();

        await page.keyboard.press('ArrowDown');

        await expect(d.getItem('Push')).toHaveAttribute('data-highlighted');
        await expect(d.getItem('Push')).toBeFocused();
      });

      test(`WHEN the third option is highlighted and the up arrow key is pressed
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
    });

    test(`GIVEN a hero dropdown with a chosen option
          WHEN the menu reopens with the down arrow key
          THEN the first item should be highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Enter');

      // second option highlighted
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Enter');
      await expect(d.getPopover()).toBeHidden();

      await d.getTrigger().press('ArrowDown');

      await expect(d.getPopover()).toBeVisible();
      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      await expect(d.getItemAt(0)).toBeFocused();
    });

    test(`GIVEN a hero dropdown whose second item was clicked
          WHEN the menu reopens with the keyboard under the resting mouse pointer
          THEN the first item should stay highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.openDropdown('click');
      await d.getItemAt(1).click();
      await expect(d.getPopover()).toBeHidden();

      await d.openDropdown('Enter');
      await page.waitForTimeout(500);

      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      await expect(d.getItemAt(1)).not.toHaveAttribute('data-highlighted');
    });

    test(`GIVEN an open scrolling menu
          WHEN pressing the end key
          THEN the last item should be highlighted and scrolled into view`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-scroll-tab');
      await d.openDropdown('Enter');
      await expect(d.getItem('Apple')).toBeFocused();
      await expect(d.getItem('Plum')).not.toBeInViewport();

      await page.keyboard.press('End');

      await expect(d.getItem('Plum')).toHaveAttribute('data-highlighted');
      await expect(d.getItem('Plum')).toBeInViewport();
    });
  });

  test.describe('looping', () => {
    test.describe('GIVEN an open dropdown without loop', () => {
      test(`WHEN the up arrow key is pressed on the first item
            THEN the first item should stay highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');
        await d.openDropdown('Enter');
        await expect(d.getItem('Commit')).toBeFocused();

        await page.keyboard.press('ArrowUp');

        await expect(d.getItem('Commit')).toHaveAttribute('data-highlighted');
        await expect(d.getItem('Commit')).toBeFocused();
      });

      test(`WHEN the down arrow key is pressed on the last item
            THEN the last item should stay highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');
        await d.openDropdown('Enter');
        await d.getHighlightedItem().press('End');
        await expect(d.getItem('develop')).toBeFocused();

        await page.keyboard.press('ArrowDown');

        await expect(d.getItem('develop')).toHaveAttribute('data-highlighted');
        await expect(d.getItem('develop')).toBeFocused();
      });
    });

    test.describe('GIVEN an open dropdown with loop', () => {
      test(`WHEN the down arrow key is pressed on the last item
            THEN the first item should be highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'test-loop');
        await d.openDropdown('Enter');
        await d.getHighlightedItem().press('End');
        await expect(d.getItem('Delete')).toBeFocused();

        await page.keyboard.press('ArrowDown');

        await expect(d.getItem('Edit')).toHaveAttribute('data-highlighted');
        await expect(d.getItem('Edit')).toBeFocused();
      });

      test(`WHEN the up arrow key is pressed on the first item
            THEN the last item should be highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'test-loop');
        await d.openDropdown('Enter');
        await expect(d.getItem('Edit')).toBeFocused();

        await page.keyboard.press('ArrowUp');

        await expect(d.getItem('Delete')).toHaveAttribute('data-highlighted');
        await expect(d.getItem('Delete')).toBeFocused();
      });
    });
  });

  test.describe('selecting options', () => {
    test.describe('GIVEN an opened hero dropdown with the first option highlighted', () => {
      test(`WHEN the Enter key is pressed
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

      test(`WHEN the Space key is pressed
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

    test.describe('GIVEN an open dropdown with an onClick$ on its items', () => {
      test(`WHEN the Enter key is pressed on an item
            THEN its onClick$ should run once`, async ({ page }) => {
        const { driver: d } = await setup(page, 'test-item-actions');
        await d.openDropdown('Enter');
        await expect(d.getItem('Edit')).toBeFocused();

        await page.keyboard.press('Enter');

        await expect(d.getPopover()).toBeHidden();
        await expect(page.getByTestId('clicks')).toHaveText('onClick$ calls: ["Edit"]');
      });

      test(`WHEN the Space key is pressed on an item
            THEN its onClick$ should run once`, async ({ page }) => {
        const { driver: d } = await setup(page, 'test-item-actions');
        await d.openDropdown('Enter');
        await expect(d.getItem('Edit')).toBeFocused();

        await page.keyboard.press('Space');

        await expect(d.getPopover()).toBeHidden();
        await expect(page.getByTestId('clicks')).toHaveText('onClick$ calls: ["Edit"]');
      });
    });

    test.describe('GIVEN an open dropdown with the first checkbox item is highlighted', () => {
      test(`WHEN the Enter key is pressed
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

      test(`WHEN the Space key is pressed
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
    });

    test.describe('GIVEN an open dropdown with the first radio group item is highlighted', () => {
      test(`WHEN the Enter key is pressed
            THEN the first radio group item should have aria-checked`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openDropdown('click');

        await d.getItemAt(6).click();
        await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'true');
        await expect(d.getItemAt(6)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('ArrowUp');
        await expect(d.getItemAt(5)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('Enter');

        await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'true');
        await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'false');
      });

      test(`WHEN the Space key is pressed
            THEN the first radio group item should have aria-checked`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openDropdown('click');

        await d.getItemAt(6).click();
        await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'true');
        await expect(d.getItemAt(6)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('ArrowUp');
        await expect(d.getItemAt(5)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('Space');

        await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'true');
        await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'false');
      });
    });

    test.describe('GIVEN an open dropdown with the second radio group item is highlighted', () => {
      test(`WHEN the Enter key is pressed
            THEN the second radio group item should have aria-checked`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openDropdown('click');

        await d.getItemAt(5).click();
        await d.getHighlightedItem().press('End');
        await expect(d.getItemAt(6)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('Enter');

        await expect(d.getItemAt(5)).toHaveAttribute('aria-checked', 'false');
        await expect(d.getItemAt(6)).toHaveAttribute('aria-checked', 'true');
      });

      test(`WHEN the Space key is pressed
            THEN the second radio group item should have aria-checked`, async ({
        page,
      }) => {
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
});

test.describe('Disabled', () => {
  test.describe('GIVEN an open dropdown with the third option disabled', () => {
    test(`THEN It should have aria-disabled`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('Enter');
      await expect(d.getItemAt(2)).toBeDisabled();
    });

    test(`WHEN pressing Arrow Down two times
          THEN the fourth option should have data-highlighted`, async ({ page }) => {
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

  test(`GIVEN an open dropdown with a disabled item
        WHEN the disabled item is clicked
        THEN nothing should happen`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-item-actions');
    await d.openDropdown('click');

    await d.getItem('Archive').click({ force: true });
    await expect(d.getPopover()).toBeVisible();
    await d.getItem('Edit').click();

    await expect(d.getPopover()).toBeHidden();
    await expect(page.getByTestId('clicks')).toHaveText('onClick$ calls: ["Edit"]');
  });

  test(`GIVEN an open dropdown with a disabled radio group
        WHEN one of its items is clicked
        THEN its checked item should not change`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-radio-group');
    await d.openDropdown('click');

    await d.getItem('Large').click({ force: true });
    await d.getItem('develop').click();
    await expect(d.getItem('develop')).toHaveAttribute('aria-checked', 'true');

    await expect(d.getItem('Small')).toHaveAttribute('aria-checked', 'true');
    await expect(d.getItem('Large')).toHaveAttribute('aria-checked', 'false');
  });
});

test.describe('Props', () => {
  test('GIVEN a menu with the fixed strategy WHEN it is opened THEN it is positioned fixed', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-floating-options');

    await d.getTrigger().click();
    await expect(d.getPopover()).toBeVisible();

    await expect(d.getPopover()).toHaveCSS('position', 'fixed');
    await expect(d.getPopover()).not.toHaveAttribute('strategy');
  });

  test(`GIVEN an item with closeOnSelect={false}
        WHEN it is clicked
        THEN it should run and the menu should stay open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-item-actions');
    await d.openDropdown('click');

    await d.getItem('Duplicate').click();

    await expect(page.getByTestId('clicks')).toHaveText('onClick$ calls: ["Duplicate"]');
    await expect(d.getPopover()).toBeVisible();
  });

  test.describe('GIVEN a dropdown with bind:open and onOpenChange$', () => {
    test(`WHEN the menu is opened and closed with the trigger
          THEN onOpenChange$ should run once per change, with true then false, and not on page load`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-open-change');

      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();
      await d.getTrigger().click();
      await expect(d.getPopover()).toBeHidden();

      await expect(page.getByTestId('open-changes')).toHaveText(
        'onOpenChange$ calls: [true,false]',
      );
    });

    test(`WHEN bind:open is set to true, then to false
          THEN the menu should open, then close`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-open-change');

      await page.getByRole('button', { name: 'Open menu' }).press('Enter');
      await expect(d.getPopover()).toBeVisible();
      await page.getByRole('button', { name: 'Close menu' }).press('Enter');

      await expect(d.getPopover()).toBeHidden();
    });

    test(`WHEN the menu is opened and closed with the trigger
          THEN bind:open should be true, then false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-open-change');

      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();
      await expect(page.getByTestId('open')).toHaveText('bind:open: true');
      await d.getTrigger().click();
      await expect(d.getPopover()).toBeHidden();

      await expect(page.getByTestId('open')).toHaveText('bind:open: false');
    });
  });

  test.describe('GIVEN a checkbox item with bind:checked and another with onChange$', () => {
    test(`WHEN bind:checked is set to true
          THEN its item should be checked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-checkbox-item');

      await page.getByRole('button', { name: 'Check Show Git Log' }).click();
      await d.openDropdown('click');

      await expect(d.getItem('Show Git Log')).toHaveAttribute('aria-checked', 'true');
    });

    test(`WHEN the item with bind:checked is clicked
          THEN bind:checked should be true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-checkbox-item');
      await d.openDropdown('click');

      await d.getItem('Show Git Log').click();

      await expect(d.getItem('Show Git Log')).toHaveAttribute('aria-checked', 'true');
      await expect(page.getByTestId('checked')).toHaveText('bind:checked: true');
    });

    test(`WHEN the item with onChange$ is clicked once
          THEN its onChange$ should run once, with true, and not on page load`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-checkbox-item');
      await d.openDropdown('click');

      await d.getItem('Show History').click();

      await expect(d.getItem('Show History')).toHaveAttribute('aria-checked', 'true');
      await expect(page.getByTestId('changes')).toHaveText('onChange$ calls: [true]');
    });
  });

  test.describe('GIVEN a radio group with bind:value and onChange$', () => {
    test(`WHEN bind:value is set to "develop"
          THEN the "develop" item should be checked`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-radio-group');

      await page.getByRole('button', { name: 'Pick develop' }).click();
      await d.openDropdown('click');

      await expect(d.getItem('develop')).toHaveAttribute('aria-checked', 'true');
      await expect(d.getItem('main')).toHaveAttribute('aria-checked', 'false');
    });

    test(`WHEN the "develop" item is clicked
          THEN bind:value should be "develop"`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-radio-group');
      await d.openDropdown('click');

      await d.getItem('develop').click();

      await expect(d.getItem('develop')).toHaveAttribute('aria-checked', 'true');
      await expect(page.getByTestId('value')).toHaveText('bind:value: "develop"');
    });

    test(`WHEN the "develop" item is clicked once
          THEN onChange$ should run once, with "develop", and not on page load`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-radio-group');
      await d.openDropdown('click');

      await d.getItem('develop').click();

      await expect(d.getItem('develop')).toHaveAttribute('aria-checked', 'true');
      await expect(page.getByTestId('changes')).toHaveText(
        'onChange$ calls: ["develop"]',
      );
    });
  });
});

test.describe('A11y', () => {
  test.describe('GIVEN an open hero dropdown', () => {
    test(`THEN an item should have the menuitem role, and a radio item the menuitemradio role with aria-checked`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await expect(
        d.getPopover().getByRole('menuitem', { name: 'Commit' }),
      ).toBeVisible();
      await expect(
        d.getPopover().getByRole('menuitemradio', { name: 'main' }),
      ).toHaveAttribute('aria-checked', 'true');
    });

    test(`THEN a checkbox item should have the menuitemcheckbox role with aria-checked`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await expect(
        d.getPopover().getByRole('menuitemcheckbox', { name: 'Show Git Log' }),
      ).toHaveAttribute('aria-checked', 'false');
    });

    test(`THEN a group should be named by its label`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openDropdown('click');

      await expect(d.getPopover().getByRole('group', { name: 'Actions' })).toContainText(
        'Commit',
      );
    });
  });

  test(`GIVEN a dropdown with the groups "Edit" and "Share"
        WHEN the menu opens
        THEN each group should be named by its own label`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-groups');

    await d.openDropdown('click');

    const menu = d.getPopover();
    await expect(menu.getByRole('group', { name: 'Edit' })).toContainText('Copy');
    await expect(menu.getByRole('group', { name: 'Share' })).toContainText('Send a link');
  });
});

test.describe('Modal', () => {
  test.describe('GIVEN a dropdown without modal (the default)', () => {
    test('WHEN a press closes the menu THEN it reaches the button it lands on', async ({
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

    test('WHEN the menu is open THEN an outside button stays exposed to screen readers', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-modal?modal=off');
      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();

      await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveCount(1);
    });
  });

  test.describe('GIVEN a dropdown with modal', () => {
    test('WHEN a press closes the menu THEN it does not reach the button it lands on', async ({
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

    test('WHEN the mouse moves over an outside button while the menu is open THEN the button is not hovered', async ({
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

    test('WHEN the menu is open THEN an outside button is hidden from screen readers', async ({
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

    test('WHEN the menu is open THEN the page does not scroll', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-modal');
      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');

      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();
      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

      await d.getTrigger().click();
      await expect(d.getPopover()).toBeHidden();
      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
    });

    test('WHEN the menu is open and the trigger is clicked THEN the menu still closes', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-modal');
      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();

      await d.getTrigger().click();

      await expect(d.getPopover()).toBeHidden();
    });

    test('WHEN an item is clicked THEN it still runs', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-modal');
      await d.getTrigger().click();
      await expect(d.getPopover()).toBeVisible();

      await d.getItemAt(0).click();

      await expect(page.getByTestId('item-clicks')).toHaveText('item clicks: 1');
    });

    test.describe('touch', () => {
      test.use({ hasTouch: true });

      test('WHEN a tap lands outside THEN it only closes the menu', async ({ page }) => {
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
});

test.describe('Styles', () => {
  test(`GIVEN a hero dropdown that opened and closed once
        WHEN it opens and closes again
        THEN its menu has only data-open, then only data-closed`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');
    const menu = d.getRoot().getByRole('menu', { includeHidden: true });
    await d.openDropdown('click');
    await d.getTrigger().click();
    await expect(d.getPopover()).toBeHidden();

    await d.openDropdown('click');
    await expect(menu).toHaveAttribute('data-open', '');
    await expect(menu).not.toHaveAttribute('data-closed');
    await d.getTrigger().click();
    await expect(d.getPopover()).toBeHidden();

    await expect(menu).toHaveAttribute('data-closed', '');
    await expect(menu).not.toHaveAttribute('data-open');
  });
});
