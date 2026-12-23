import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { createTestDriver } from './select.driver';
import {
  centerOf,
  recordFormEvents,
  recordPressEvents,
  recordTimers,
} from '../../utils/test-utils';

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/select/${exampleName}`);

  const driver = createTestDriver(page.locator('[data-qui-select-root]'));

  return {
    driver,
  };
}

test.describe('Mouse Behavior', () => {
  test.describe('GIVEN a hero select', () => {
    test(`WHEN clicking on the trigger
          THEN open up the listbox AND aria-expanded should be true`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().click();

      await expect(d.getListbox()).toBeVisible();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
    });

    test('WHEN the label is clicked THEN the trigger gets focus', async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getRoot().getByText('Logged in users').click();

      await expect(d.getTrigger()).toBeFocused();
    });
  });

  test.describe('GIVEN a hero select with an open listbox', () => {
    test(`WHEN the trigger is clicked
          THEN close the listbox AND aria-expanded should be false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openListbox('click');

      await d.getTrigger().click();
      await expect(d.getListbox()).toBeHidden();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    test(`WHEN an option is clicked
          THEN close the listbox AND aria-expanded should be false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openListbox('click');

      await d.getItemAt(0).click();

      await expect(d.getListbox()).toBeHidden();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    test(`WHEN the 3rd option is clicked
          THEN the 3rd option should be the selected value`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openListbox('click');

      const thirdOptStr = await d.getItemAt(2).textContent();
      await d.getItemAt(2).click();

      await expect(d.getItemAt(2)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getValueElement()).toHaveText(thirdOptStr!);
    });

    test('WHEN an option is picked with the mouse THEN focus goes back to the trigger: clicking "Ryan" leaves focus on the trigger', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.openListbox('click');

      await page.getByRole('option', { name: 'Ryan' }).click();

      await expect(d.getListbox()).toBeHidden();
      await expect(d.getTrigger()).toBeFocused();
    });

    test('WHEN the pointer moves over Jim THEN Jim is highlighted', async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.openListbox('click');
      const jim = d.getRoot().getByRole('option', { name: 'Jim' });

      await jim.hover();

      await expect(jim).toHaveAttribute('data-highlighted', '');
    });
  });

  test('GIVEN an onChange$ that moves focus WHEN an option is picked THEN focus stays there: picking "Ryan" leaves focus on the next field', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-focus-after-pick');
    await d.openListbox('click');

    await page.getByRole('option', { name: 'Ryan' }).click();

    await expect(page.getByRole('textbox', { name: 'Next field' })).toBeFocused();
  });

  test(`GIVEN a select
        WHEN adding new users and selecting a new user
        THEN the new user should be the selected value`, async ({ page }) => {
    const { driver: d } = await setup(page, 'add-users');

    await page.getByRole('button', { name: 'Add Users' }).click();

    await expect(d.getItems()).toHaveCount(8);

    await d.openListbox('click');
    const expectedValue = 'Bob';

    await expect(d.getItemAt(7)).toHaveText(expectedValue);
    await d.getItemAt(7).click();
    await expect(d.getValueElement()).toHaveText(expectedValue);
  });

  test(`GIVEN an open hero select
        WHEN clicking on the group label
        THEN the listbox should remain open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'group');

    await d.openListbox('click');

    const label = d.getRoot().locator('[data-group-label]').first();

    await expect(label).toBeVisible();
    await label.click();
    await expect(d.getListbox()).toBeVisible();
  });
});

test.describe('Keyboard Behavior', () => {
  test.describe('listbox open / close', () => {
    test.describe('GIVEN a hero select', () => {
      test(`WHEN focusing the trigger and hitting enter
            THEN open up the listbox AND aria-expanded should be true`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('Enter');

        await expect(d.getListbox()).toBeVisible();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
      });

      test(`WHEN pressing the space key
            THEN open up the listbox AND aria-expanded should be true`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('Space');

        await expect(d.getListbox()).toBeVisible();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
      });

      test(`WHEN pressing the down arrow key
            THEN open up the listbox AND aria-expanded should be true`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowDown');
        await expect(d.getListbox()).toBeVisible();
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
        await expect(d.getListbox()).toBeHidden();
      });
    });

    test.describe('GIVEN a hero select with an open listbox', () => {
      test(`WHEN focusing the trigger and hitting enter
            THEN close the listbox AND aria-expanded should be false`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('click');

        await d.getTrigger().focus();
        await d.getTrigger().press('Enter');
        await expect(d.getListbox()).toBeHidden();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
      });

      test(`WHEN pressing the space key
            THEN close listbox AND aria-expanded should be false`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Space');

        await d.getTrigger().focus();
        await d.getTrigger().press('Space');
        await expect(d.getListbox()).toBeHidden();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
      });

      test(`WHEN pressing the escape key
            THEN the listbox should close
            AND aria-expanded should be false`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('click');

        await d.getTrigger().focus();
        await d.getTrigger().press('Escape');
        await expect(d.getListbox()).toBeHidden();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
      });

      test(`WHEN focusing something outside of the hero select's trigger
            THEN the listbox should close
            AND aria-expanded should be false`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Enter');
        await d.getTrigger().press('Tab');
        await expect(d.getListbox()).toBeHidden();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
      });

      test('WHEN Escape is pressed on an option THEN the listbox closes and focus goes back to the trigger', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');
        await d.openListbox('Enter');
        await expect(d.getRoot().getByRole('option', { name: 'Tim' })).toBeFocused();

        await page.keyboard.press('Escape');

        await expect(d.getListbox()).toBeHidden();
        await expect(d.getTrigger()).toBeFocused();
      });
    });

    test.describe('GIVEN a select inside a modal', () => {
      test('WHEN Escape is pressed THEN only the listbox closes', async ({ page }) => {
        await page.goto('/headless/select/test-in-modal');
        await page.getByRole('button', { name: 'Open modal' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        const d = createTestDriver(page.getByRole('dialog'));
        await d.openListbox('click');

        await page.keyboard.press('Escape');

        await expect(d.getListbox()).toBeHidden();
        await expect(page.getByRole('dialog')).toBeVisible();
      });

      test('WHEN Escape is pressed on an option THEN only the listbox closes', async ({
        page,
      }) => {
        await page.goto('/headless/select/test-in-modal');
        await page.getByRole('button', { name: 'Open modal' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        const d = createTestDriver(page.getByRole('dialog'));
        await d.openListbox('click');
        await page.keyboard.press('ArrowDown');
        await expect(d.getHighlightedItem()).toBeFocused();

        await page.keyboard.press('Escape');

        await expect(d.getListbox()).toBeHidden();
        await expect(page.getByRole('dialog')).toBeVisible();
      });

      test('WHEN Escape is pressed on an option THEN focus goes back to the trigger, inside the modal', async ({
        page,
      }) => {
        await page.goto('/headless/select/test-in-modal');
        await page.getByRole('button', { name: 'Open modal' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        const d = createTestDriver(page.getByRole('dialog'));
        await d.openListbox('click');
        await page.keyboard.press('ArrowDown');
        await expect(d.getHighlightedItem()).toBeFocused();

        await page.keyboard.press('Escape');

        await expect(d.getListbox()).toBeHidden();
        await expect(d.getTrigger()).toBeFocused();
      });

      test('WHEN an option is picked THEN focus goes back to the trigger, inside the modal', async ({
        page,
      }) => {
        await page.goto('/headless/select/test-in-modal');
        await page.getByRole('button', { name: 'Open modal' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        const d = createTestDriver(page.getByRole('dialog'));
        await d.openListbox('click');

        await page.getByRole('option', { name: 'Ryan' }).click();

        await expect(d.getListbox()).toBeHidden();
        await expect(d.getTrigger()).toBeFocused();
      });

      test('WHEN a second Escape is pressed THEN the modal closes', async ({ page }) => {
        await page.goto('/headless/select/test-in-modal');
        await page.getByRole('button', { name: 'Open modal' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        const d = createTestDriver(page.getByRole('dialog'));
        await d.openListbox('click');
        await page.keyboard.press('Escape');
        await expect(d.getListbox()).toBeHidden();

        await page.keyboard.press('Escape');

        await expect(page.getByRole('dialog')).toBeHidden();
      });
    });

    test.describe('GIVEN a select with a scrolling list', () => {
      test('WHEN the list is opened with a click AND Tab is pressed on the trigger THEN focus moves to the next field, not into the list', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-scroll-tab');
        await d.openListbox('click');
        await d.getTrigger().focus();

        await page.keyboard.press('Tab');

        await expect(page.getByRole('textbox', { name: 'Next field' })).toBeFocused();
      });

      test('WHEN the list is opened with the keyboard AND Shift+Tab is pressed on an option THEN focus moves back to the trigger', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-scroll-tab');
        await d.openListbox('Enter');
        await expect(d.getHighlightedItem()).toBeFocused();

        await page.keyboard.press('Shift+Tab');

        await expect(d.getTrigger()).toBeFocused();
      });

      test('WHEN the list is opened with the keyboard AND Tab is pressed on an option THEN the list closes and focus moves to the next field', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-scroll-tab');
        await d.openListbox('Enter');
        await expect(d.getRoot().getByRole('option', { name: 'Apple' })).toBeFocused();

        await page.keyboard.press('Tab');

        await expect(page.getByRole('textbox', { name: 'Next field' })).toBeFocused();
        await expect(d.getListbox()).toBeHidden();
      });
    });
  });

  test.describe('data-highlighted navigation', () => {
    test.describe('GIVEN a hero select', () => {
      test(`WHEN pressing the down arrow key
            THEN the listbox should be opened
            AND the first option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowDown');
        await expect(d.getListbox()).toBeVisible();

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      });

      test(`WHEN pressing the enter key
            THEN open up the listbox
            AND the first option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('Enter');
        await expect(d.getListbox()).toBeVisible();

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      });

      test(`WHEN pressing the space key
            THEN open up the listbox
            AND the first option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('Space');
        await expect(d.getListbox()).toBeVisible();

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      });

      test(`WHEN pressing the up arrow
            THEN open up the listbox
            AND the last option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowUp');
        await expect(d.getListbox()).toBeVisible();

        await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');
      });

      test('WHEN the listbox is opened with a click AND ArrowDown is pressed THEN the first option gets focus', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');
        await d.openListbox('click');

        await page.keyboard.press('ArrowDown');

        const tim = d.getRoot().getByRole('option', { name: 'Tim' });
        await expect(tim).toBeFocused();
        await expect(tim).toHaveAttribute('data-highlighted', '');
      });
    });

    test.describe('GIVEN an open hero select', () => {
      test(`WHEN pressing the end key
            THEN the last option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Enter');

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('End');

        await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');
      });

      test(`WHEN pressing the home key after the end key
            THEN the first option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Enter');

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

        await d.openListbox('Enter');

        // first index highlighted

        await expect(d.getHighlightedItem()).toHaveAttribute('data-highlighted');

        await d.getHighlightedItem().focus();
        await d.getHighlightedItem().press('ArrowDown');
        await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      });

      test(`WHEN the third option is highlighted and the up arrow key is pressed
            THEN the second option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Enter');

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('ArrowDown');
        await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('ArrowDown');
        await expect(d.getItemAt(2)).toHaveAttribute('data-highlighted');

        await d.getHighlightedItem().press('ArrowUp');
        await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      });
    });

    test(`GIVEN a hero select with a chosen option
          WHEN the down arrow key is pressed
          THEN the data-highlighted option should not change on re-open`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.openListbox('Enter');

      // second option highlighted
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Enter');
      await expect(d.getListbox()).toBeHidden();

      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
    });

    test(`GIVEN a hero select with an option picked with the mouse, then another with the keyboard
          WHEN the listbox reopens under the resting mouse pointer
          THEN the option picked last should stay highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.openListbox('click');
      await d.getItemAt(1).click();
      await expect(d.getListbox()).toBeHidden();
      await d.openListbox('Enter');
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(2)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('Enter');
      await expect(d.getListbox()).toBeHidden();

      await d.openListbox('Enter');
      await page.waitForTimeout(500);

      await expect(d.getItemAt(2)).toHaveAttribute('data-highlighted');
      await expect(d.getItemAt(1)).not.toHaveAttribute('data-highlighted');
    });

    test(`GIVEN an open select with multiple groups and a scrollable listbox
          AND the last option is not visible
          WHEN the end key is pressed
          THEN the last option should be visible`, async ({ page }) => {
      const { driver: d } = await setup(page, 'scrollable');

      await d.openListbox('Enter');

      await d.getHighlightedItem().press('End');

      await expect(d.getItemAt('last')).toBeInViewport();
    });
  });

  test.describe('selecting options', () => {
    test.describe('GIVEN an open select', () => {
      test(`WHEN the first option is highlighted
            AND the Enter key is pressed
            THEN the listbox should be closed and aria-expanded should be false`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Enter');

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('Enter');
        await expect(d.getListbox()).toBeHidden();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
      });

      test(`WHEN an option has data-highlighted
            AND the Enter key is pressed
            THEN option value should be the selected value
            AND should have an aria-selected of true`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Enter');

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        const expectedValue = await d.getItemAt(0).textContent();
        await d.getHighlightedItem().press('Enter');
        await expect(d.getValueElement()).toHaveText(expectedValue!);
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
      });

      test(`WHEN an option has data-highlighted
            AND the Space key is pressed
            THEN the listbox should be closed and aria-expanded false`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Space');

        // second option highlighted
        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('Space');
        await expect(d.getListbox()).toBeHidden();
        await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
      });

      test(`WHEN an option has data-highlighted
            AND the Space key is pressed
            THEN option value should be the selected value
            AND should have an aria-selected of true`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Space');

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        const expectedValue = await d.getItemAt(0).textContent();
        await d.getItemAt(0).press('Space');
        await expect(d.getValueElement()).toHaveText(expectedValue!);
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
      });

      test(`WHEN an option is selected
            THEN focus should go back to the trigger`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Space');

        await d.getHighlightedItem().press('Enter');
        await expect(d.getTrigger()).toBeFocused();
      });
    });

    test.describe('GIVEN no selected item and a placeholder', () => {
      test(`WHEN pressing the right arrow key once
            THEN the first enabled option should be selected and have aria-selected`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        const firstItemValue = await d.getItemAt(0).textContent();
        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowRight');

        await expect(d.getValueElement()).toHaveText(firstItemValue!);
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      });

      test(`WHEN pressing the right arrow key twice
            THEN the second option should be selected and highlighted`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'hero');

        const firstItemValue = await d.getItemAt(0).textContent();
        const secondItemValue = await d.getItemAt(1).textContent();

        await d.getTrigger().press('ArrowRight');
        await expect(d.getValueElement()).toHaveText(firstItemValue!);
        await d.getTrigger().press('ArrowRight');

        await expect(d.getValueElement()).toHaveText(secondItemValue!);
        await expect(d.getItemAt(1)).toHaveAttribute('aria-selected', 'true');
        await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      });
    });

    test(`GIVEN the second item is selected
          WHEN pressing the left arrow key
          THEN the first item should be selected and have aria-selected & data-highlighted`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().focus();
      await d.getTrigger().press('ArrowRight');
      await expect(d.getValueElement()).toHaveText('Tim');
      await d.getTrigger().press('ArrowRight');
      await expect(d.getValueElement()).toHaveText('Ryan');

      await d.getTrigger().press('ArrowLeft');
      await expect(d.getValueElement()).toHaveText('Tim');
      await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
    });
  });

  test.describe('typeahead', () => {
    test.describe('GIVEN an open select with typeahead support', () => {
      test(`WHEN the user types in the letter "j"
            THEN the first option starting with the letter "j" should have data-highlighted`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'typeahead');
        await d.openListbox('ArrowDown');
        await d.getItemAt(0).press('j');
        const highlightedOpt = d.getRoot().locator('[data-highlighted]');
        await expect(highlightedOpt).toContainText('j', { ignoreCase: true });
      });

      test(`WHEN the user types in the letter "j" twice
            THEN the second option starting with the letter "j" should have data-highlighted`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'typeahead');
        await d.openListbox('ArrowDown');

        await d.getHighlightedItem().pressSequentially('jj', { delay: 1250 });
        await expect(d.getHighlightedItem()).toContainText('jessie', {
          ignoreCase: true,
        });
      });

      test(`WHEN the user types in the letters "jjt"
            THEN the first option starting with the letter "t" should have data-highlighted`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'typeahead');
        await d.openListbox('ArrowDown');
        await d.getHighlightedItem().pressSequentially('jjt', { delay: 1250 });
        await expect(d.getHighlightedItem()).toContainText('tim', { ignoreCase: true });
      });

      test(`WHEN the user types in the letter "a"
            AND waits a bit, then types in the letter "je"
            THEN the first option starting with "je" should have data-highlighted`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'typeahead');
        await d.openListbox('ArrowDown');
        await d.getHighlightedItem().pressSequentially('a', { delay: 1500 });
        await d.getHighlightedItem().pressSequentially('je', { delay: 100 });
        await expect(d.getHighlightedItem()).toContainText('jessie', {
          ignoreCase: true,
        });
      });

      test(`WHEN the user types in a letter that does not match any option
            THEN the data-highlighted value should not change.`, async ({ page }) => {
        const { driver: d } = await setup(page, 'typeahead');
        await d.openListbox('ArrowDown');
        await d.getHighlightedItem().pressSequentially('am', { delay: 1250 });
        await expect(d.getHighlightedItem()).toContainText('abby', { ignoreCase: true });
      });

      test(`WHEN the user types in a letter three times
            THEN the data-highlighted value should cycle through the options`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'typeahead');
        await d.openListbox('ArrowDown');
        await d.getHighlightedItem().pressSequentially('jjj', { delay: 1250 });
        await expect(d.getHighlightedItem()).toContainText('jim', { ignoreCase: true });
      });
    });

    test(`GIVEN an open select with typeahead support and grouped options
          WHEN the user types a letter matching an option in one group
          AND the user types a letter matching an option in another group
          THEN the data-highlighted value should switch groups`, async ({ page }) => {
      const { driver: d } = await setup(page, 'group');
      await d.openListbox('ArrowDown');
      await d.getHighlightedItem().press('j');
      await expect(d.getHighlightedItem()).toContainText('Jim', { ignoreCase: true });
      await d.getHighlightedItem().press('d');
      await expect(d.getHighlightedItem()).toContainText('dog', { ignoreCase: true });
    });

    test.describe('GIVEN a closed select with typeahead support', () => {
      test(`WHEN the user types a letter matching an option
            THEN the display value should first matching option`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');
        await d.getTrigger().press('j');
        await expect(d.getTrigger()).toHaveText('Jim');
      });

      test(`WHEN the user types a letter matching an option
            THEN the first matching option should be selected`, async ({ page }) => {
        // ideally want to refactor this so that even if the test example is changed, the test will still pass, getting it more programmatically.
        const { driver: d } = await setup(page, 'hero');
        await d.getTrigger().focus();
        const char = 'j';
        await d.getTrigger().press(char);
        const firstJOption = d.getRoot().locator('[data-item]', { hasText: char }).nth(0);
        await expect(firstJOption).toHaveAttribute('aria-selected', 'true');
        await expect(firstJOption).toHaveAttribute('data-highlighted');
      });
    });
  });

  test.describe('looping', () => {
    test.describe('GIVEN an open basic select', () => {
      test(`AND the last option is data-highlighted
            WHEN the down key is pressed
            THEN data-highlighted should stay on the last option`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        // initially last option is highlighted
        await d.openListbox('Enter');
        await d.getItemAt(0).press('End');
        await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');

        await d.getItemAt('last').press('ArrowDown');
        await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');
      });

      test(`AND the first option is data-highlighted
            WHEN the up arrow key is pressed
            THEN data-highlighted should stay on the first option`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        await d.openListbox('Enter');
        const firstItem = d.getItemAt(0);
        await expect(firstItem).toHaveAttribute('data-highlighted');
        await firstItem.press('ArrowUp');
        await expect(firstItem).toHaveAttribute('data-highlighted');
      });
    });

    test.describe('GIVEN a closed basic select', () => {
      test(`AND the last option is selected
            WHEN the right arrow key is pressed
            THEN it should stay on the last option`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        // initially last option is highlighted & listbox closed
        await d.openListbox('Enter');
        await d.getItemAt(0).press('End');

        const lastItem = d.getItemAt('last');
        await expect(lastItem).toHaveAttribute('data-highlighted');
        await lastItem.press('Enter');
        await expect(lastItem).toHaveAttribute('aria-selected', 'true');
        await expect(d.getListbox()).toBeHidden();

        await d.getTrigger().press('ArrowRight');
        await expect(lastItem).toHaveAttribute('data-highlighted');
        await expect(lastItem).toHaveAttribute('aria-selected', 'true');
      });

      test(`AND the first option is selected
            WHEN the left arrow key is pressed
            THEN it should stay on the first option`, async ({ page }) => {
        const { driver: d } = await setup(page, 'hero');

        // initially first option is highlighted & listbox closed
        await d.openListbox('Enter');
        await expect(d.getListbox()).toBeVisible();
        await d.getItemAt(0).press('Enter');

        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
        await expect(d.getListbox()).toBeHidden();

        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowLeft');
        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
      });
    });

    test.describe('GIVEN an open select with loop enabled', () => {
      test(`AND the last option is data-highlighted
            WHEN the down arrow key is pressed
            THEN the first option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'loop');

        // initially last option is highlighted
        await d.openListbox('Enter');
        await d.getHighlightedItem().press('End');

        await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');

        await d.getHighlightedItem().press('ArrowDown');
        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      });

      test(`AND the first option is data-highlighted
            WHEN the up arrow key is pressed
            THEN the last option should have data-highlighted`, async ({ page }) => {
        const { driver: d } = await setup(page, 'loop');

        // initially last option is highlighted
        await d.openListbox('Enter');
        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');

        await d.getHighlightedItem().press('ArrowUp');
        await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');
      });
    });

    test.describe('GIVEN a closed select with loop enabled', () => {
      test(`AND the last option is selected
            WHEN the right arrow key is pressed
            THEN it should loop to the first option`, async ({ page }) => {
        const { driver: d } = await setup(page, 'loop');

        // initially last option is highlighted
        await d.openListbox('Enter');
        await d.getHighlightedItem().press('End');
        await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('Enter');

        await expect(d.getListbox()).toBeHidden();

        await expect(d.getItemAt('last')).toHaveAttribute('aria-selected', 'true');

        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowRight');
        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
      });

      test(`AND the first option is selected
            WHEN the left arrow key is pressed
            THEN it should loop to the last option`, async ({ page }) => {
        const { driver: d } = await setup(page, 'loop');

        // initially select first option
        await d.openListbox('Enter');
        await d.getHighlightedItem().press('Enter');

        await expect(d.getListbox()).toBeHidden();

        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');

        await d.getTrigger().focus();
        await d.getTrigger().press('ArrowLeft');
        await expect(d.getItemAt('last')).toHaveAttribute('data-highlighted');
        await expect(d.getItemAt('last')).toHaveAttribute('aria-selected', 'true');
      });
    });
  });
});

test.describe('Disabled', () => {
  test.describe('GIVEN an open disabled select', () => {
    test(`AND the first option is disabled
          WHEN clicking the disabled option
          THEN it should not be picked
          AND the listbox should stay open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');
      const tim = d.getRoot().getByRole('option', { name: 'Tim' });
      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Ryan' }).click();
      await expect(d.getTrigger()).toHaveText('Ryan');
      await d.openListbox('click');
      await expect(tim).toBeDisabled();

      await tim.click({ force: true });

      await expect(d.getListbox()).toBeVisible();
      await expect(d.getTrigger()).toHaveText('Ryan');
      await expect(tim).toHaveAttribute('aria-selected', 'false');
    });

    test(`WHEN first option is disabled
          THEN the second option should have data-highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await d.openListbox('ArrowDown');

      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
    });

    test(`WHEN the last option is disabled and the end key is pressed
          THEN the second last index should have data-highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await d.openListbox('ArrowDown');
      await d.getHighlightedItem().press('End');
      const length = await d.getItemsLength();
      const lastEnabledOption = d.getItemAt(length - 2);
      await expect(lastEnabledOption).toHaveAttribute('data-highlighted');
    });

    test(`WHEN the second option is highlighted and the down arrow key is pressed
          AND the first and third options are disabled
          THEN the fourth option should be highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await d.openListbox('ArrowDown');
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(3)).toHaveAttribute('data-highlighted');
    });

    test(`WHEN the fourth is highlighted and the up key is pressed
          AND the first and third options are disabled
          THEN the second option should be highlighted`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      // initially the fourh option is highlighted
      await d.openListbox('ArrowDown');
      const secondOption = await d.getItemAt(1);
      await expect(secondOption).toHaveAttribute('data-highlighted');
      await d.getHighlightedItem().press('ArrowDown');
      await expect(d.getItemAt(3)).toHaveAttribute('data-highlighted');

      await d.getHighlightedItem().press('ArrowUp');
      await expect(secondOption).toHaveAttribute('data-highlighted');
    });

    test('WHEN typing a letter THEN it skips a disabled option that starts with it', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'disabled');
      await d.openListbox('ArrowDown');

      await d.getHighlightedItem().press('j');

      await expect(d.getItemAt(4)).toHaveAttribute('data-highlighted');
    });
  });

  test.describe('GIVEN a closed disabled select', () => {
    test('WHEN typing a letter THEN it skips a disabled option that starts with it', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'disabled');

      await d.getTrigger().press('j');

      await expect(d.getTrigger()).toHaveText('Joan');
    });

    test('WHEN typing a letter that only a disabled option starts with THEN it keeps the selected option', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'disabled');
      await d.getTrigger().press('r');
      await expect(d.getTrigger()).toHaveText('Ryan');

      await d.getTrigger().press('t');
      await d.openListbox('ArrowDown');

      await expect(d.getTrigger()).toHaveText('Ryan');
    });

    test('WHEN typing several letters THEN it skips a disabled option that starts with them', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-typeahead-disabled');
      await d.getTrigger().press('j');
      await expect(d.getTrigger()).toHaveText('Joan');

      await d.getTrigger().press('i');

      await expect(d.getTrigger()).toHaveText('Jimmy');
    });
  });

  test.describe('GIVEN disabled on the root', () => {
    test('WHEN the select renders THEN the trigger is disabled', async ({ page }) => {
      await page.goto('/headless/select/test-disabled-select');

      await expect(
        page
          .locator('[data-qui-select-root]', { hasText: 'Disabled from the start' })
          .getByRole('combobox'),
      ).toBeDisabled();
    });

    test('WHEN it is set after the page loads THEN the trigger is disabled', async ({
      page,
    }) => {
      await page.goto('/headless/select/test-disabled-select');
      const trigger = page
        .locator('[data-qui-select-root]', { hasText: 'Disabled later' })
        .getByRole('combobox');
      await expect(trigger).toBeEnabled();

      await page.getByRole('button', { name: 'Disable', exact: true }).click();

      await expect(trigger).toBeDisabled();
    });
  });
});

test.describe('Props', () => {
  test('GIVEN a listbox with shift WHEN it opens THEN it stays inside the viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 900, height: 500 });
    const { driver: d } = await setup(page, 'test-shift');

    await d.getTrigger().click();
    await expect(d.getListbox()).toBeVisible();

    const rightEdge = await d
      .getListbox()
      .evaluate((listbox) => listbox.getBoundingClientRect().right);
    expect(rightEdge).toBeLessThanOrEqual(900);
    await expect(d.getListbox()).not.toHaveAttribute('shift');
  });

  test(`GIVEN a basic select
        WHEN there is a placeholder
        THEN the placeholder should be presented instead of a selected value`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');

    await expect(d.getValueElement()).toHaveText('Select an option');
  });

  test.describe('uncontrolled', () => {
    test(`GIVEN an uncontrolled select with a value prop on the root component
          WHEN the value data matches the fourth option
          THEN the selected value should be the data passed to the value prop
          AND the fourth option should have data-highlighted
          AND aria-selected set to true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'uncontrolled');

      const expectedValue = await d.getItemAt(3).textContent();

      await expect(d.getValueElement()).toHaveText(expectedValue!);
      await expect(d.getItemAt(3)).toHaveAttribute('data-highlighted');
      await expect(d.getItemAt(3)).toHaveAttribute('aria-selected', 'true');
    });

    test(`
      GIVEN a select
      WHEN the first option is selected on render
      THEN the first option should be displayed`, async ({ page }) => {
      const { driver: d } = await setup(page, 'first-value-selected');

      const expectedValue = await d.getItemAt(0).textContent();

      await expect(d.getValueElement()).toHaveText(expectedValue!);
      await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
      await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
    });
  });

  test.describe('controlled', () => {
    test(`GIVEN a controlled select with a bind:value prop on the root component
          WHEN the signal data matches the second option
          THEN the selected value should be the data passed to the bind:value prop
          AND should should have data-highlighted
          AND aria-selected set to true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'controlled');

      const expectedValue = await d.getItemAt(1).textContent();

      await expect(d.getValueElement()).toContainText(expectedValue!);
      await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
      await expect(d.getItemAt(1)).toHaveAttribute('aria-selected', 'true');
    });

    test.describe('GIVEN a controlled closed select with a bind:open prop on the root component', () => {
      test(`WHEN the bind:open signal changes to true
            THEN the listbox should open to reflect the new signal value`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'bind-open');

        await expect(d.getListbox()).toBeHidden();

        await page.getByRole('button', { name: 'Toggle open state' }).click();

        await expect(d.getListbox()).toBeVisible();
      });

      test('WHEN the bind:open signal changes back to false THEN the listbox closes', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-bind-open');
        await page.getByRole('button', { name: 'Open', exact: true }).press('Enter');
        await expect(d.getListbox()).toBeVisible();

        await page.getByRole('button', { name: 'Close', exact: true }).press('Enter');

        await expect(d.getListbox()).toBeHidden();
      });

      test('WHEN the trigger is clicked, then an option is picked THEN the bind:open signal follows: true, then false', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-bind-open');

        await d.openListbox('click');
        await expect(page.getByTestId('open')).toHaveText('bind:open: true');
        await d.getRoot().getByRole('option', { name: 'Ryan' }).click();

        await expect(d.getListbox()).toBeHidden();
        await expect(page.getByTestId('open')).toHaveText('bind:open: false');
      });
    });
  });

  test.describe('option value', () => {
    test.describe('GIVEN a select with distinct display and option values', () => {
      test(`WHEN the 2nd option is selected
            THEN the selected value matches the 2nd option's value`, async ({ page }) => {
        const { driver: d } = await setup(page, 'item-value');

        await d.openListbox('Enter');

        await expect(page.locator('p')).toContainText('The selected value is: null');
        await d.getHighlightedItem().press('ArrowDown');
        await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
        await d.getHighlightedItem().press('Enter');

        await expect(page.locator('p')).toContainText('The selected value is: 1');
      });

      test(`WHEN a controlled value is set to the 5th option
            THEN the selected value matches the 5th option's value`, async ({ page }) => {
        const { driver: d } = await setup(page, 'controlled-value');

        await expect(d.getTrigger()).toHaveText('Ryan');
        await page.getByRole('button', { name: 'Change to Abby' }).click();

        await expect(d.getTrigger()).toHaveText(`Abby`);
      });

      test(`WHEN the 5th option is selected
            AND it clicks another option
            AND it goes back to the 5th option programmatically
            THEN the bind:value signal should update to reflect the 5th option's value`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'controlled-value');

        await expect(d.getTrigger()).toHaveText('Ryan');
        // setup
        await page.getByRole('button', { name: 'Change to Abby' }).click();
        await expect(d.getTrigger()).toHaveText(`Abby`);

        await d.openListbox('click');
        await d.getItemAt(1).click();
        await expect(d.getTrigger()).toHaveText(`Ryan`);
        await page.getByRole('button', { name: 'Change to Abby' }).click();
        await expect(d.getTrigger()).toHaveText(`Abby`);
      });
    });

    test.describe('GIVEN a select with bind:value', () => {
      test('WHEN bind:value is set THEN it chooses the option with that exact value, not one it contains', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-value-sync?value=BROTHER');

        await expect(d.getTrigger()).toHaveText('Brother');
      });

      test('WHEN an option whose value contains another one is picked THEN bind:value is set to it', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-value-sync?value=SISTER');

        await d.openListbox('click');
        await d.getRoot().getByRole('option', { name: 'Brother' }).click();

        await expect(d.getTrigger()).toHaveText('Brother');
        await expect(page.getByTestId('value')).toHaveText('bind:value: "BROTHER"');
      });

      test('WHEN an option with an empty value is picked THEN bind:value is set to an empty string', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-value-sync?value=SISTER');

        await d.openListbox('click');
        await d.getRoot().getByRole('option', { name: 'Anyone' }).click();

        await expect(d.getTrigger()).toHaveText('Anyone');
        await expect(page.getByTestId('value')).toHaveText('bind:value: ""');
      });

      test('WHEN bind:value is empty THEN it chooses the option with an empty value', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-value-sync?value=');

        await expect(d.getTrigger()).toHaveText('Anyone');
      });

      test('WHEN bind:value starts empty THEN a pick updates it', async ({ page }) => {
        const { driver: d } = await setup(page, 'test-value-sync?value=&anyone=off');
        await expect(d.getTrigger()).toHaveText('Select an option');

        await d.openListbox('click');
        await d.getRoot().getByRole('option', { name: 'Sister' }).click();

        await expect(page.getByTestId('value')).toHaveText('bind:value: "SISTER"');
      });
    });

    test.describe('GIVEN a select with no value', () => {
      test('WHEN the select renders THEN it shows the placeholder, even beside an option whose value is empty', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-value-sync?unset');

        await expect(d.getTrigger()).toHaveText('Select an option');
        await expect(d.getItemAt(0)).toHaveText('Anyone');
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'false');
      });

      test('WHEN the option whose value is empty is picked first THEN it runs onChange$ with "" and sets bind:value to ""', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-value-sync?unset');
        await expect(page.getByTestId('value')).toHaveText('bind:value:');

        await d.openListbox('click');
        await d.getRoot().getByRole('option', { name: 'Anyone' }).click();

        await expect(d.getTrigger()).toHaveText('Anyone');
        await expect(page.getByTestId('changes')).toHaveText('onChange$: [""]');
        await expect(page.getByTestId('value')).toHaveText('bind:value: ""');
      });
    });
  });

  test.describe('GIVEN a select with an onChange$ prop', () => {
    test(`WHEN the select value changes
          THEN onChange$ should run: picking Jessie counts 1 change`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'change-value');

      await d.openListbox('click');

      await d.getItemAt(3).click();

      const sibling = d.getRoot().locator('+ p');
      await expect(sibling).toHaveText('You have changed 1 times');
    });

    test('WHEN an option is picked THEN onChange$ runs once', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-value-sync?value=SISTER');

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Brother' }).click();

      await expect(d.getTrigger()).toHaveText('Brother');
      await expect(page.getByTestId('changes')).toHaveText('onChange$: ["BROTHER"]');
    });

    test('WHEN the parent sets bind:value THEN onChange$ does not run', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-value-sync?value=BROTHER');

      await page.getByRole('button', { name: 'Set to Sister' }).click();

      await expect(d.getTrigger()).toHaveText('Sister');
      await expect(page.getByTestId('changes')).toHaveText('onChange$: []');
    });

    test('WHEN the selected option is picked again THEN onChange$ does not run: picking Sister while Sister is selected, then Brother, runs it for Brother only', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-value-sync?value=SISTER');
      await expect(d.getTrigger()).toHaveText('Sister');

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Sister' }).click();
      await expect(d.getListbox()).toBeHidden();
      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Brother' }).click();

      await expect(page.getByTestId('changes')).toHaveText('onChange$: ["BROTHER"]');
    });

    test('WHEN two options are picked in a row THEN the select ends on the second one: Brother, then Sister, leave Sister, bind:value "SISTER" and an onChange$ for each', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-value-sync?value=OTHER&anyone=off');

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Brother' }).click();
      await expect(d.getListbox()).toBeHidden();
      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Sister' }).click();

      await expect(d.getTrigger()).toHaveText('Sister');
      await expect(page.getByTestId('value')).toHaveText('bind:value: "SISTER"');
      await expect(page.getByTestId('changes')).toHaveText(
        'onChange$: ["BROTHER","SISTER"]',
      );
    });

    test('WHEN an option is picked THEN the pick shows while a slow onChange$ still runs', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-value-sync?value=SISTER&delay=3000');

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Brother' }).click();

      await expect(d.getTrigger()).toHaveText('Brother', { timeout: 1000 });
      await expect(page.getByTestId('value')).toHaveText('bind:value: "BROTHER"', {
        timeout: 1000,
      });
    });
  });

  test(`GIVEN a select with an onOpenChange$ prop
        WHEN the listbox opens, then closes
        THEN onOpenChange$ should run each time with the new state`, async ({ page }) => {
    const { driver: d } = await setup(page, 'open-change');
    const state = page.getByText('It is currently:');
    const runs = d.getRoot().locator('+ p');

    await d.openListbox('click');
    await expect(state).toHaveText('It is currently: open');
    await expect(runs).toHaveText('The listbox opened and closed 1 time(s)');
    await d.getTrigger().click();

    await expect(state).toHaveText('It is currently: closed');
    await expect(runs).toHaveText('The listbox opened and closed 2 time(s)');
  });
});

test.describe('A11y', () => {
  test.describe('GIVEN a hero select', () => {
    test('WHEN Axe validates it, closed and open, THEN there are no violations', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      const initialResults = await new AxeBuilder({ page })
        .include('[data-qui-select-root]')
        .analyze();

      expect(initialResults.violations).toEqual([]);

      await d.openListbox('click');

      const afterClickResults = await new AxeBuilder({ page })
        .include('[data-qui-select-root]')
        .analyze();

      expect(afterClickResults.violations).toEqual([]);
    });

    test('WHEN the select renders THEN the trigger is a combobox named by the label', async ({
      page,
    }) => {
      await setup(page, 'hero');

      await expect(page.getByRole('combobox', { name: 'Logged in users' })).toBeVisible();
    });
  });

  test('GIVEN a select without a label WHEN nothing is picked THEN the display value names the trigger', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'group');

    await expect(d.getTrigger()).toHaveAccessibleName('Select an option');
  });

  test('GIVEN a select with a description WHEN the select renders THEN the description describes the trigger', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'description');

    await expect(d.getTrigger()).toHaveAccessibleDescription(
      'Select a user to see their profile',
    );
  });

  test('GIVEN a required select WHEN the select renders THEN the trigger is required for screen readers', async ({
    page,
  }) => {
    await setup(page, 'test-required');

    await expect(page.getByRole('combobox')).toHaveAttribute('aria-required', 'true');
  });

  test.describe('GIVEN a select with an error message', () => {
    test('WHEN the select renders THEN the trigger is invalid for screen readers', async ({
      page,
    }) => {
      await setup(page, 'test-required?error=on');

      await expect(page.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
    });

    test('WHEN the select renders THEN the error message describes the trigger', async ({
      page,
    }) => {
      await setup(page, 'test-required?error=on');

      await expect(page.getByRole('combobox')).toHaveAccessibleDescription(
        'Make sure to select an option',
      );
    });
  });

  test.describe('GIVEN a select without an error message', () => {
    test('WHEN the select renders THEN the trigger is not invalid', async ({ page }) => {
      await setup(page, 'test-required');

      await expect(page.getByRole('combobox')).not.toHaveAttribute(
        'aria-invalid',
        'true',
      );
    });

    test('WHEN the trigger is given an aria-invalid THEN it is kept: aria-invalid="true" stays', async ({
      page,
    }) => {
      await page.goto('/headless/select/test-invalid');

      await expect(
        page
          .locator('[data-qui-select-root]', { hasText: 'Trigger marked invalid' })
          .getByRole('combobox'),
      ).toHaveAttribute('aria-invalid', 'true');
    });
  });

  test.describe('GIVEN invalid on the root', () => {
    test('WHEN the select renders THEN the select is invalid: the trigger gets data-invalid and aria-invalid="true"', async ({
      page,
    }) => {
      await page.goto('/headless/select/test-invalid');
      const trigger = page
        .locator('[data-qui-select-root]', { hasText: 'Invalid from the start' })
        .getByRole('combobox');

      await expect(trigger).toHaveAttribute('data-invalid', '');
      await expect(trigger).toHaveAttribute('aria-invalid', 'true');
    });

    test('WHEN it is set after the page loads THEN the select is invalid: "Mark invalid" sets aria-invalid on the trigger', async ({
      page,
    }) => {
      await page.goto('/headless/select/test-invalid');
      const trigger = page
        .locator('[data-qui-select-root]', { hasText: 'Invalid later' })
        .getByRole('combobox');
      await expect(trigger).not.toHaveAttribute('aria-invalid', 'true');

      await page.getByRole('button', { name: 'Mark invalid' }).click();

      await expect(trigger).toHaveAttribute('aria-invalid', 'true');
    });
  });

  test(`GIVEN a select with groups
        WHEN the listbox opens
        THEN each group should be named by its own label`, async ({ page }) => {
    const { driver: d } = await setup(page, 'group');

    await d.openListbox('ArrowDown');

    const groups = d.getListbox().getByRole('group');
    await expect(groups.nth(0)).toHaveAccessibleName('People');
    await expect(groups.nth(1)).toHaveAccessibleName('Animals');
  });

  test(`GIVEN a select with aria-controls
        WHEN the select renders
        THEN the trigger's aria-controls should be equal to the ID of the listbox`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');
    await d.openListbox('Enter');
    const listboxId = await d.getListbox().getAttribute('id');

    await expect(d.getTrigger()).toHaveAttribute('aria-controls', `${listboxId}`);
  });

  test(`GIVEN a multi-select
        WHEN the select renders
        THEN the listbox should have aria-multiselectable to true`, async ({ page }) => {
    const { driver: d } = await setup(page, 'multiple');
    await d.openListbox('Enter');

    await expect(d.getListbox()).toHaveAttribute('aria-multiselectable', 'true');
  });
});

test.describe('Multiple Selection', () => {
  test.describe('mouse behavior', () => {
    test.describe('GIVEN a multi select', () => {
      test(`WHEN clicking an option
            THEN the option should be selected
            AND the listbox should remain open`, async ({ page }) => {
        const { driver: d } = await setup(page, 'multiple');
        await d.openListbox('click');
        await d.getItemAt(0).click();
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
        await expect(d.getListbox()).toBeVisible();
      });

      test(`WHEN clicking one option
            AND clicking the same option again
            THEN it should toggle between selected and unselected`, async ({ page }) => {
        const { driver: d } = await setup(page, 'multiple');
        await d.openListbox('click');
        await d.getItemAt(0).click();
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
        await d.getItemAt(0).click();
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'false');
      });

      test(`WHEN clicking one option
            AND clicking another option
            THEN the selected value should contain both options`, async ({ page }) => {
        const { driver: d } = await setup(page, 'multiple');
        await d.openListbox('click');
        await d.getItemAt(0).click();
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
        await d.getItemAt(1).click();
        await expect(d.getItemAt(1)).toHaveAttribute('aria-selected', 'true');

        await expect(d.getValueElement()).toHaveText('Tim, Ryan');
      });
    });
  });

  test.describe('bind:value and onChange$', () => {
    test('GIVEN a multi select with pills WHEN the Tim pill is removed THEN Tim is unselected and Ryan stays selected', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'multiple-pill');
      const pills = d.getRoot().locator('.select-pill');
      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Tim' }).click();
      await expect(pills).toHaveText(['Tim']);
      await d.getRoot().getByRole('option', { name: 'Ryan' }).click();
      await expect(pills).toHaveText(['Tim', 'Ryan']);

      await pills.filter({ hasText: 'Tim' }).locator('svg').click();

      await expect(pills).toHaveText(['Ryan']);
      await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'false');
      await expect(d.getItemAt(1)).toHaveAttribute('aria-selected', 'true');
    });

    test.describe('GIVEN a multi select with Tim picked', () => {
      test('WHEN Ryan is picked THEN onChange$ runs with every picked value: ["Tim","Ryan"]', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-multiple-value');

        await d.openListbox('click');
        await d.getRoot().getByRole('option', { name: 'Ryan' }).click();

        await expect(page.getByTestId('value')).toHaveText('bind:value: ["Tim","Ryan"]');
        await expect(page.getByTestId('changes')).toHaveText(
          'onChange$: [["Tim","Ryan"]]',
        );
      });

      test('WHEN Tim, the last picked option, is unpicked THEN onChange$ runs with []', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-multiple-value');

        await d.openListbox('click');
        await d.getRoot().getByRole('option', { name: 'Tim' }).click();

        await expect(page.getByTestId('value')).toHaveText('bind:value: []');
        await expect(page.getByTestId('changes')).toHaveText('onChange$: [[]]');
      });
    });
  });

  test.describe('keyboard behavior', () => {
    for (const key of ['Enter', 'Space']) {
      test(`GIVEN an open multi select
            WHEN pressing the ${key} key
            AND pressing the ${key} key again
            THEN the selected option should toggle between selected and unselected`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'multiple');
        await d.openListbox('Enter');
        await d.getHighlightedItem().press(key);
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
        await d.getHighlightedItem().press(key);
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'false');
      });
    }

    test.describe('GIVEN a multi select', () => {
      test(`WHEN selecting an option
            AND hitting the escape key
            THEN the listbox should be closed`, async ({ page }) => {
        const { driver: d } = await setup(page, 'multiple');
        await d.openListbox('click');
        await d.getItemAt(0).click();
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
        await d.getHighlightedItem().press('Escape');
        await expect(d.getListbox()).toBeHidden();
      });

      test(`WHEN hitting the shift + arrow down key
            THEN focus should move to the next option, and toggle that option`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'multiple');
        await d.openListbox('Enter');
        await d.getHighlightedItem().press('Shift+ArrowDown');
        await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');
        await expect(d.getItemAt(1)).toHaveAttribute('aria-selected', 'true');
      });

      test(`WHEN hitting the shift + arrow up key
            THEN focus should move to the previous option, and toggle that option`, async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'multiple');
        // initial setup
        await d.openListbox('Enter');
        await d.getHighlightedItem().press('ArrowDown');
        await expect(d.getItemAt(1)).toHaveAttribute('data-highlighted');

        await d.getHighlightedItem().press('Shift+ArrowUp');
        await expect(d.getItemAt(0)).toHaveAttribute('data-highlighted');
        await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
      });

      test('WHEN Ctrl+A is pressed THEN every option gets selected', async ({ page }) => {
        const { driver: d } = await setup(page, 'multiple');
        await d.openListbox('Enter');
        await expect(d.getRoot().getByRole('option', { name: 'Tim' })).toBeFocused();

        await page.keyboard.press('Control+a');

        await expect(d.getValueElement()).toHaveText('Tim, Ryan, Jim, Jessie, Abby');
        await expect(
          d.getRoot().locator('[data-item][aria-selected="true"]'),
        ).toHaveCount(5);
      });
    });
  });
});

test.describe('Modal', () => {
  test.describe('GIVEN a select without modal', () => {
    test('WHEN a press closes the listbox THEN it reaches the button it lands on', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-modal?modal=off');
      await d.getTrigger().click();
      await expect(d.getListbox()).toBeVisible();
      const outside = page.getByTestId('outside');
      const seenEvents = await recordPressEvents(outside);
      const { x, y } = await centerOf(outside);

      await page.mouse.click(x, y);

      await expect(d.getListbox()).toBeHidden();
      await expect(outside).toHaveText('outside clicks: 1');
      expect(await seenEvents()).toContain('click');
    });

    test('WHEN the listbox is open THEN an outside button stays exposed to screen readers', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-modal?modal=off');
      await d.getTrigger().click();
      await expect(d.getListbox()).toBeVisible();

      await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveCount(1);
    });
  });

  test.describe('GIVEN a select with modal', () => {
    test('WHEN a press closes the listbox THEN it does not reach the button it lands on', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-modal');
      await d.getTrigger().click();
      await expect(d.getListbox()).toBeVisible();
      const outside = page.getByTestId('outside');
      const seenEvents = await recordPressEvents(outside);
      const { x, y } = await centerOf(outside);

      await page.mouse.click(x, y);

      await expect(d.getListbox()).toBeHidden();
      expect(await seenEvents()).toEqual([]);
      await expect(outside).toHaveText('outside clicks: 0');
    });

    test('WHEN the pointer moves over an outside button while the listbox is open THEN the button is not hovered', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-modal');
      await d.getTrigger().click();
      await expect(d.getListbox()).toBeVisible();
      const outside = page.getByTestId('outside');
      const { x, y } = await centerOf(outside);

      await page.mouse.move(x, y);

      expect(await outside.evaluate((button) => button.matches(':hover'))).toBe(false);
    });

    test('WHEN the listbox is open THEN an outside button is hidden from screen readers', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-modal');
      await d.getTrigger().click();
      await expect(d.getListbox()).toBeVisible();
      await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveCount(0);

      await d.getTrigger().click();
      await expect(d.getListbox()).toBeHidden();

      await expect(page.getByRole('button', { name: /outside clicks/ })).toHaveCount(1);
    });

    test('WHEN the listbox is open THEN the page does not scroll', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-modal');
      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');

      await d.getTrigger().click();
      await expect(d.getListbox()).toBeVisible();
      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

      await d.getTrigger().click();
      await expect(d.getListbox()).toBeHidden();
      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
    });

    test('WHEN the trigger is clicked THEN it still closes the listbox', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-modal');
      await d.getTrigger().click();
      await expect(d.getListbox()).toBeVisible();

      await d.getTrigger().click();

      await expect(d.getListbox()).toBeHidden();
    });

    test('WHEN an option is clicked THEN it still gets selected', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-modal');
      await d.getTrigger().click();
      await expect(d.getListbox()).toBeVisible();

      await d.getItemAt(1).click();

      await expect(d.getListbox()).toBeHidden();
      await expect(d.getTrigger()).toHaveText('Ryan');
    });

    test.describe('touch', () => {
      test.use({ hasTouch: true });

      test('WHEN a tap lands outside THEN it only closes the listbox', async ({
        page,
      }) => {
        const { driver: d } = await setup(page, 'test-modal');
        await d.getTrigger().tap();
        await expect(d.getListbox()).toBeVisible();
        const outside = page.getByTestId('outside');
        const seenEvents = await recordPressEvents(outside);
        const { x, y } = await centerOf(outside);

        await page.touchscreen.tap(x, y);

        await expect(d.getListbox()).toBeHidden();
        expect(await seenEvents()).toEqual([]);
        await expect(outside).toHaveText('outside clicks: 0');
      });
    });
  });
});

test.describe('Styles', () => {
  const widthOf = (locator: Locator) =>
    locator.evaluate((element) => Math.round(element.getBoundingClientRect().width));

  test.describe('GIVEN a 300px trigger', () => {
    test('WHEN a list with short options opens THEN it is as wide as its trigger: "Tim" gives a 300px list', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-list-width');

      await d.openListbox('click');

      await expect.poll(() => widthOf(d.getListbox())).toBe(300);
    });

    test('WHEN a list with long options opens THEN it keeps its own width: options wider than the trigger are not cut', async ({
      page,
    }) => {
      await page.goto('/headless/select/test-list-width?options=long');
      const d = createTestDriver(page.locator('[data-qui-select-root]'));

      await d.openListbox('click');

      await expect.poll(() => widthOf(d.getListbox())).toBeGreaterThan(300);
    });

    test("WHEN the app sets its own min-width THEN it wins over the default: min-width: 0 in the app's CSS keeps the list narrow", async ({
      page,
    }) => {
      await page.goto('/headless/select/test-list-width?min-width=0');
      const d = createTestDriver(page.locator('[data-qui-select-root]'));

      await d.openListbox('click');
      await expect(d.getListbox()).toBeVisible();

      expect(await widthOf(d.getListbox())).toBeLessThan(300);
    });

    test('WHEN the trigger widens while the list is open THEN the list follows it: widening the trigger to 400px widens the list', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-list-width');
      await d.openListbox('click');
      await expect.poll(() => widthOf(d.getListbox())).toBe(300);

      await d.getTrigger().evaluate((trigger) => (trigger.style.width = '400px'));

      await expect.poll(() => widthOf(d.getListbox())).toBe(400);
    });

    test("WHEN the list doesn't float THEN it keeps its own width: floating={false} leaves the list narrow", async ({
      page,
    }) => {
      await page.goto('/headless/select/test-list-width?floating=false');
      const d = createTestDriver(page.locator('[data-qui-select-root]'));

      await d.openListbox('click');
      await expect(d.getListbox()).toBeVisible();

      expect(await widthOf(d.getListbox())).toBeLessThan(300);
    });
  });

  test('GIVEN a trigger that keeps moving in a zooming container WHEN the list opens and Peach is added to it THEN no "ResizeObserver loop" error is logged', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const counted = window as Window & { resizeObserverErrors?: number };
      counted.resizeObserverErrors = 0;
      window.addEventListener('error', (e) => {
        if (e.message.includes('ResizeObserver loop')) {
          counted.resizeObserverErrors = (counted.resizeObserverErrors ?? 0) + 1;
        }
      });
    });
    const { driver: d } = await setup(page, 'test-zoom');

    await d.openListbox('Enter');
    await expect(d.getRoot().getByRole('option', { name: 'Peach' })).toBeAttached();
    await page.waitForTimeout(500);

    const errors = await page.evaluate(
      () => (window as Window & { resizeObserverErrors?: number }).resizeObserverErrors,
    );
    expect(errors).toBe(0);
  });

  test.describe('GIVEN a listbox laid out with flex', () => {
    test('WHEN it is closed THEN it stays hidden', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-flex-panel');

      await expect(d.getTrigger()).toBeVisible();
      await expect(page.locator('[popover]')).toBeHidden();
    });

    test('WHEN it opens THEN it shows', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-flex-panel');

      await d.getTrigger().click();

      await expect(d.getListbox()).toBeVisible();
      await expect(d.getListbox()).toHaveCSS('display', 'flex');
    });

    test('WHEN it is closed again THEN it is hidden again', async ({ page }) => {
      const { driver: d } = await setup(page, 'test-flex-panel');
      await d.getTrigger().click();
      await expect(d.getListbox()).toBeVisible();

      await d.getTrigger().click();

      await expect(page.locator('[popover]')).toBeHidden();
    });
  });

  test('GIVEN a hero select WHEN the listbox opens, then closes THEN its root, trigger, display value and listbox get data-open, then data-closed', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');
    const parts = [
      d.getRoot(),
      d.getTrigger(),
      d.getValueElement(),
      d.getRoot().getByRole('listbox', { includeHidden: true }),
    ];
    await d.openListbox('click');
    for (const part of parts) {
      await expect(part).toHaveAttribute('data-open', '');
      await expect(part).not.toHaveAttribute('data-closed');
    }

    await d.getTrigger().click();

    await expect(d.getListbox()).toBeHidden();
    for (const part of parts) {
      await expect(part).toHaveAttribute('data-closed', '');
      await expect(part).not.toHaveAttribute('data-open');
    }
  });

  test('GIVEN a select with item indicators WHEN Ryan is picked THEN Ryan gets data-selected and shows its indicator, and Tim gets neither', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'indicator');
    const tim = d.getRoot().getByRole('option', { name: 'Tim' });
    const ryan = d.getRoot().getByRole('option', { name: 'Ryan' });
    await d.openListbox('click');
    await ryan.click();
    await expect(d.getTrigger()).toHaveText('Ryan');

    await d.openListbox('click');

    await expect(ryan).toHaveAttribute('data-selected', '');
    await expect(ryan.locator('svg')).toBeVisible();
    await expect(tim).not.toHaveAttribute('data-selected');
    await expect(tim.locator('svg')).toBeHidden();
  });
});

test.describe('Forms', () => {
  test.describe('GIVEN a select in a form', () => {
    test('WHEN Enter is pressed in a text field THEN it submits the form instead of opening the select: Enter in "Name" submits and the list stays closed', async ({
      page,
    }) => {
      await page.goto('/headless/select/test-form-enter');

      await page.getByRole('textbox', { name: 'Name' }).press('Enter');

      await expect(page.getByTestId('submits')).toHaveText('submits: 1');
      await expect(page.getByRole('listbox')).toBeHidden();
    });

    test('WHEN the trigger is given a type THEN it is kept: type="submit" renders a submit button', async ({
      page,
    }) => {
      await page.goto('/headless/select/test-form-enter?trigger-type=submit');

      await expect(page.getByRole('combobox')).toHaveAttribute('type', 'submit');
    });
  });

  test('GIVEN a Modular Forms form that requires a pick WHEN an option is picked after another one THEN it accepts the last option picked', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'validation');

    await d.openListbox('click');
    await d.getRoot().getByRole('option', { name: 'Tim' }).click();
    await expect(d.getTrigger()).toHaveText('Tim');
    await d.openListbox('click');
    await d.getRoot().getByRole('option', { name: 'Abby' }).click();
    await expect(d.getTrigger()).toHaveText('Abby');

    const submitted = page.waitForEvent(
      'console',
      (message) => message.text() === 'submitted!',
    );
    await page.getByRole('button', { name: 'Submit my form!' }).click();
    await submitted;
    await expect(page.getByText('Make sure to select an option')).toBeHidden();
  });

  test.describe('GIVEN a select with a hidden native select', () => {
    test('WHEN an option is picked THEN the hidden select sends one input event, then one change event, holding the picked option', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-hidden-select');
      const seenEvents = await recordFormEvents(page.locator('form'));

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Tim' }).click();
      await expect(d.getTrigger()).toHaveText('Tim');
      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Abby' }).click();

      await expect
        .poll(seenEvents)
        .toEqual(['input: Tim', 'change: Tim', 'input: Abby', 'change: Abby']);
    });

    test('WHEN the selected option is picked again THEN the hidden select sends no event', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-hidden-select?value=Tim');
      const seenEvents = await recordFormEvents(page.locator('form'));

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Tim' }).click();
      await expect(d.getListbox()).toBeHidden();
      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Abby' }).click();

      await expect.poll(seenEvents).toEqual(['input: Abby', 'change: Abby']);
    });

    test('WHEN the select is multiple THEN it holds every picked option when it sends input', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'form');
      const seenEvents = await recordFormEvents(page.locator('form'));

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Tim' }).click();
      await expect.poll(seenEvents).toEqual(['input: Tim', 'change: Tim']);
      await d.getRoot().getByRole('option', { name: 'Abby' }).click();

      await expect
        .poll(seenEvents)
        .toEqual(['input: Tim', 'change: Tim', 'input: Tim, Abby', 'change: Tim, Abby']);
    });

    test('WHEN bind:value is set in code THEN the hidden select sends one input and one change event with the new value', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-hidden-select');
      const seenEvents = await recordFormEvents(page.locator('form'));

      await page.getByRole('button', { name: 'Set to Abby' }).click();

      await expect(d.getTrigger()).toHaveText('Abby');
      await expect.poll(seenEvents).toEqual(['input: Abby', 'change: Abby']);
    });

    test('WHEN the form is submitted without a pick THEN it sends the initial value', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-hidden-select?value=Jim');
      await expect(d.getTrigger()).toHaveText('Jim');

      await page.getByRole('button', { name: 'Submit' }).click();

      await expect(page.getByTestId('submitted')).toHaveText('["Jim"]');
    });

    test('WHEN the select is required THEN it keeps the form from submitting until an option is picked: Submit with no pick sends nothing, then picking Tim and Submit sends "Tim"', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-hidden-select?required');
      const submit = page.getByRole('button', { name: 'Submit' });

      await submit.click();
      await page.waitForTimeout(500);
      await expect(page.getByTestId('submitted')).toHaveText('');

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Tim' }).click();
      await submit.click();

      await expect(page.getByTestId('submitted')).toHaveText('["Tim"]');
    });

    test('WHEN the browser autofills February THEN the select shows it without running onChange$: only picking March runs it', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-autofill');

      await d.getRoot().locator('select').selectOption('February', { force: true });
      await expect(d.getTrigger()).toHaveText('February');
      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'March' }).click();

      await expect(d.getTrigger()).toHaveText('March');
      await expect(page.getByTestId('changes')).toHaveText('onChange$: ["March"]');
    });
  });

  test.describe('GIVEN a required select named "user" in a form', () => {
    test(`WHEN required turns off after the page loads
          THEN the form should submit with no pick
          AND the select should no longer be required for screen readers`, async ({
      page,
    }) => {
      await setup(page, 'test-form-props-later');
      const field = page.getByRole('combobox');
      await expect(field).toHaveAttribute('aria-required', 'true');

      await page.getByRole('button', { name: 'Toggle required' }).click();
      await expect(field).not.toHaveAttribute('aria-required', 'true');
      await page.getByRole('button', { name: 'Submit' }).click();

      await expect(page.getByTestId('submitted')).toHaveText('submitted: user=');
    });

    test(`WHEN required turns off, then on again
          THEN the form should not submit with no pick
          AND the select should be required for screen readers`, async ({ page }) => {
      await setup(page, 'test-form-props-later');
      const toggle = page.getByRole('button', { name: 'Toggle required' });
      const field = page.getByRole('combobox');
      await toggle.click();
      await expect(field).not.toHaveAttribute('aria-required', 'true');

      await toggle.click();
      await expect(field).toHaveAttribute('aria-required', 'true');
      await page.getByRole('button', { name: 'Submit' }).click();
      await page.waitForTimeout(500);

      await expect(page.getByTestId('submitted')).toHaveText('submitted: nothing');
    });

    test(`WHEN its name changes to "owner" after the page loads and Tim is picked
          THEN the form should send owner=Tim`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-form-props-later');
      await page.getByRole('button', { name: 'Rename' }).click();
      await d.openListbox('Enter');
      await page.getByRole('option', { name: 'Tim' }).click();

      await page.getByRole('button', { name: 'Submit' }).click();

      await expect(page.getByTestId('submitted')).toHaveText('submitted: owner=Tim');
    });
  });
});

test.describe('Options that change', () => {
  test.describe('GIVEN a select with Cherry selected', () => {
    test('WHEN the options are reversed THEN the selected option stays marked: Cherry stays selected and Apple, now third, is not', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');

      await page.getByRole('button', { name: 'Reverse' }).click();

      await expect(d.getItemAt(0)).toHaveText('Cherry');
      await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getItemAt(2)).toHaveText('Apple');
      await expect(d.getItemAt(2)).toHaveAttribute('aria-selected', 'false');
    });

    test('WHEN an option is clicked after the options are reversed THEN the click picks it: clicking Apple shows Apple and sets bind:value to "apple"', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');
      await page.getByRole('button', { name: 'Reverse' }).click();
      await expect(d.getItemAt(0)).toHaveText('Cherry');

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Apple' }).click();

      await expect(d.getTrigger()).toHaveText('Apple');
      await expect(page.getByTestId('value')).toHaveText('bind:value: "apple"');
    });

    test('WHEN ArrowRight is pressed on the closed trigger after the options are reversed THEN it steps from the selected option and picks Banana', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');
      await page.getByRole('button', { name: 'Reverse' }).click();
      await expect(d.getItemAt(0)).toHaveText('Cherry');

      await d.getTrigger().focus();
      await d.getTrigger().press('ArrowRight');

      await expect(d.getTrigger()).toHaveText('Banana');
      await expect(page.getByTestId('value')).toHaveText('bind:value: "banana"');
    });

    test('WHEN the list is opened after the options are reversed THEN it starts on the selected option: Enter focuses Cherry, then ArrowDown and Enter pick Banana', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');
      await page.getByRole('button', { name: 'Reverse' }).press('Enter');
      await expect(d.getItemAt(0)).toHaveText('Cherry');

      await d.openListbox('Enter');
      await expect(d.getRoot().getByRole('option', { name: 'Cherry' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(d.getRoot().getByRole('option', { name: 'Banana' })).toBeFocused();
      await page.keyboard.press('Enter');

      await expect(d.getTrigger()).toHaveText('Banana');
    });

    test('WHEN Peach is added AND "p" is typed on the closed trigger THEN typeahead matches the current options and picks Peach', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');
      await page.getByRole('button', { name: 'Add Peach' }).click();
      await expect(d.getItemAt(3)).toHaveText('Peach');

      await d.getTrigger().focus();
      await d.getTrigger().press('p');

      await expect(d.getTrigger()).toHaveText('Peach');
    });

    test('WHEN the labels turn uppercase THEN the renamed option shows its new label: the trigger shows CHERRY', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');

      await page.getByRole('button', { name: 'Uppercase' }).click();

      await expect(d.getItemAt(0)).toHaveText('APPLE');
      await expect(d.getTrigger()).toHaveText('CHERRY');
    });

    test('WHEN Cherry leaves the list THEN the select shows the placeholder and the value stays bound: the trigger shows "Choose" and bind:value stays "cherry"', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');

      await page.getByRole('button', { name: 'Remove Cherry' }).click();

      await expect(d.getItems()).toHaveCount(2);
      await expect(d.getTrigger()).toHaveText('Choose');
      await expect(page.getByTestId('value')).toHaveText('bind:value: "cherry"');
    });

    test('WHEN Cherry is removed, then comes back THEN it is selected again: after the options are reversed, Cherry is shown and selected', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');
      await page.getByRole('button', { name: 'Remove Cherry' }).click();
      await expect(d.getItems()).toHaveCount(2);

      await page.getByRole('button', { name: 'Reverse' }).click();

      await expect(d.getItemAt(0)).toHaveText('Cherry');
      await expect(d.getTrigger()).toHaveText('Cherry');
      await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
    });

    test('WHEN the options change THEN it is not a pick: reversing, removing Cherry and uppercasing run no onChange$', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');

      await page.getByRole('button', { name: 'Reverse' }).click();
      await expect(d.getItemAt(0)).toHaveText('Cherry');
      await page.getByRole('button', { name: 'Remove Cherry' }).click();
      await expect(d.getItems()).toHaveCount(2);
      await page.getByRole('button', { name: 'Uppercase' }).click();
      await expect(d.getTrigger()).toHaveText('CHERRY');

      await expect(page.getByTestId('changes')).toHaveText('onChange$: []');
      await expect(page.getByTestId('value')).toHaveText('bind:value: "cherry"');
    });

    test('WHEN Peach is added later and picked THEN the form sends it: submitting sends "peach"', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');
      await page.getByRole('button', { name: 'Add Peach' }).click();
      await expect(d.getItems()).toHaveCount(4);

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Peach' }).click();
      await expect(d.getTrigger()).toHaveText('Peach');
      await page.getByRole('button', { name: 'Submit' }).click();

      await expect(page.getByTestId('submitted')).toHaveText('["peach"]');
    });

    test('WHEN Cherry is removed THEN the form sends an empty value while it is gone: submitting sends ""', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options');
      await page.getByRole('button', { name: 'Remove Cherry' }).click();
      await expect(d.getTrigger()).toHaveText('Choose');

      await page.getByRole('button', { name: 'Submit' }).click();

      await expect(page.getByTestId('submitted')).toHaveText('[""]');
    });
  });

  test.describe('GIVEN a multiple select with Banana and Cherry picked', () => {
    test('WHEN the options are reversed THEN every picked option stays selected', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options?multiple');

      await page.getByRole('button', { name: 'Reverse' }).click();

      await expect(d.getItemAt(0)).toHaveText('Cherry');
      await expect(d.getItemAt(0)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getItemAt(1)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getItemAt(2)).toHaveAttribute('aria-selected', 'false');
      await expect(page.getByTestId('value')).toHaveText(
        'bind:value: ["banana","cherry"]',
      );
    });

    test('WHEN Cherry is removed AND Apple is picked THEN the pick keeps the values whose options are gone: bind:value is ["banana","cherry","apple"]', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-changing-options?multiple');
      await page.getByRole('button', { name: 'Remove Cherry' }).click();
      await expect(d.getItems()).toHaveCount(2);

      await d.openListbox('click');
      await d.getRoot().getByRole('option', { name: 'Apple' }).click();

      await expect(page.getByTestId('value')).toHaveText(
        'bind:value: ["banana","cherry","apple"]',
      );
    });
  });
});

test.describe('CSR', () => {
  test('GIVEN a select rendered on the client WHEN Enter, ArrowDown and Enter are pressed THEN it picks Ryan', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'csr');
    await page.getByRole('button', { name: 'CSR mode' }).press('Enter');
    await expect(d.getTrigger()).toBeVisible();

    await d.openListbox('Enter');
    await expect(d.getRoot().getByRole('option', { name: 'Tim' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(d.getRoot().getByRole('option', { name: 'Ryan' })).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(d.getTrigger()).toHaveText('Ryan');
  });
});
