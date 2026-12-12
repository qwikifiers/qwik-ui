import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createTabsTestDriver } from './tabs.driver';

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/tabs/${exampleName}`);

  const driver = createTabsTestDriver(page.locator('[data-qui-tabs-root]'));

  return {
    driver,
  };
}

test.describe('Mouse Behavior', () => {
  test(`GIVEN 3 tabs
        WHEN clicking the middle one
        THEN render the middle panel`, async ({ page }) => {
    const { driver: d } = await setup(page, 'first');

    await d.getTab(1).click();
    await expect(d.getTab(0)).toHaveAttribute('aria-selected', 'false');
    await expect(d.getTab(1)).toHaveAttribute('aria-selected', 'true');
    await expect(d.getTab(2)).toHaveAttribute('aria-selected', 'false');
    await expect(d.getTabPanel()).toBeVisible();
    await expect(d.getTabPanel()).toHaveId(/_1/);
  });

  test.describe('GIVEN 3 tabs with the automatic behavior', () => {
    test(`WHEN hovering "Carl"
          THEN "Carl" should not be selected and "Maria" should stay selected`, async ({
      page,
    }) => {
      await setup(page, 'automatic');
      await page.getByRole('tab', { name: 'Maria' }).click();
      await expect(page.getByRole('tab', { name: 'Maria' })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await page.mouse.move(0, 0);

      await page.getByRole('tab', { name: 'Carl' }).hover();
      await page.waitForTimeout(2000);

      await expect(page.getByRole('tab', { name: 'Carl' })).toHaveAttribute(
        'aria-selected',
        'false',
      );
      await expect(page.getByRole('tab', { name: 'Maria' })).toHaveAttribute(
        'aria-selected',
        'true',
      );
    });

    test(`WHEN clicking "Ida"
          THEN "Ida" should be selected`, async ({ page }) => {
      await setup(page, 'automatic');

      await page.getByRole('tab', { name: 'Ida' }).click();

      await expect(page.getByRole('tab', { name: 'Ida' })).toHaveAttribute(
        'aria-selected',
        'true',
      );
    });
  });

  // TODO: Needs fix -> QWIK ERROR Code(3): Only primitive and object literals can be serialized [Function: HTabs] Error: Code(3): Only primitive and object literals can be serialized
  test.fixme(
    `GIVEN a panel holding a plain function component
        WHEN clicking the second tab
        THEN its panel should show that component`,
    async ({ page }) => {
      const { driver: d } = await setup(page, 'test-inline-component');

      await d.getTab(1).click();

      await expect(page.getByText("Carl's biography")).toBeVisible();
    },
  );

  test.describe.skip('GIVEN tabs inside of tabs', () => {
    test(`WHEN clicking on the root second tab
          THEN it should show only the selected root panel`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-tabs-inside-of-tabs');

      await d.getAllTabs().nth(1).click();
      await expect(d.getAllTabs().nth(1)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getTabPanel()).toBeVisible();
      await expect(d.getTabPanel()).toContainText(/Carl Joachim Andersen/i);
    });

    test(`WHEN clicking on the child second tab
          THEN it should show only the selected child panel`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-tabs-inside-of-tabs');

      await d.getAllTabs().nth(4).click();

      await expect(d.getAllTabs().nth(4)).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('tabpanel', { name: 'Carl' })).toContainText(
        'Carl Joachim Andersen',
      );
      await expect(d.getAllTabs().nth(0)).toHaveAttribute('aria-selected', 'true');
    });
  });
});

test.describe('Keyboard Behavior', () => {
  test.describe('GIVEN 3 tabs', () => {
    test(`WHEN triggering the right arrow key on the first tab
          THEN the focus should be on the next tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'first');

      await d.getTab(0).focus();
      await d.getTab(0).press('ArrowRight');
      await expect(d.getTab(1)).toBeFocused();
    });

    test(`WHEN triggering the right arrow key on the last tab
          THEN the focus should be on the first tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'first');

      await d.getTab(2).focus();
      await d.getTab(2).press('ArrowRight');
      await expect(d.getTab(0)).toBeFocused();
    });

    test(`WHEN triggering the left arrow key on the second tab
          THEN the focus should be on the first tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'first');

      await d.getTab(1).focus();
      await d.getTab(1).press('ArrowLeft');
      await expect(d.getTab(0)).toBeFocused();
    });

    test(`WHEN triggering the left arrow key on the first tab
          THEN the focus should be on the last tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'first');

      await d.getTab(0).focus();
      await d.getTab(0).press('ArrowLeft');
      await expect(d.getTab(2)).toBeFocused();
    });

    test(`WHEN triggering the down arrow key or up arrow key on the second tab
          THEN the focus should stay on the second tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'manual');
      await d.getTab(0).focus();
      await d.getTab(0).press('ArrowRight');
      await expect(d.getTab(1)).toBeFocused();

      await d.getTab(1).press('ArrowDown');
      await expect(d.getTab(1)).toBeFocused();

      await d.getTab(1).press('ArrowUp');
      await expect(d.getTab(1)).toBeFocused();
    });

    test(`WHEN triggering the 'home' key on the third tab
          THEN the focus should be on the first tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'first');

      await d.getTab(2).focus();
      await d.getTab(2).press('Home');
      await expect(d.getTab(0)).toBeFocused();
    });

    test(`WHEN triggering the 'pageUp' key on the third tab
          THEN the focus should be on the first tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'first');

      await d.getTab(2).focus();
      await d.getTab(2).press('PageUp');
      await expect(d.getTab(0)).toBeFocused();
    });

    test(`WHEN triggering the 'end' key on the first tab
          THEN the focus should be on the last tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'first');

      await d.getTab(0).focus();
      await d.getTab(0).press('End');
      await expect(d.getTab(2)).toBeFocused();
    });

    test(`WHEN triggering the 'pageDown' key on the first tab
          THEN the focus should be on the last tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'first');

      await d.getTab(0).focus();
      await d.getTab(0).press('PageDown');
      await expect(d.getTab(2)).toBeFocused();
    });
  });

  test(`GIVEN 3 tabs in a scroll area
        WHEN triggering the 'pageDown' key on the first tab
        THEN the focus should be on the last tab and the scroll area should stay at the top`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-scroll-area');

    await d.getTab(0).focus();
    await d.getTab(0).press('PageDown');

    await expect(d.getTab(2)).toBeFocused();
    await expect(page.getByTestId('scroll-area')).toHaveJSProperty('scrollTop', 0);
  });

  test.describe('GIVEN 3 vertical tabs', () => {
    test(`WHEN triggering the down arrow key on the first tab
          THEN the focus should be on the next tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'vertical');

      await d.getTab(0).focus();
      await d.getTab(0).press('ArrowDown');
      await expect(d.getTab(1)).toBeFocused();
    });

    test(`WHEN triggering the down arrow key on the last tab
          THEN the focus should be on the first tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'vertical');

      await d.getTab(2).focus();
      await d.getTab(2).press('ArrowDown');
      await expect(d.getTab(0)).toBeFocused();
    });

    test(`WHEN triggering the up arrow key on the second tab
          THEN the focus should be on the first tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'vertical');

      await d.getTab(1).focus();
      await d.getTab(1).press('ArrowUp');
      await expect(d.getTab(0)).toBeFocused();
    });

    test(`WHEN triggering the up arrow key on the first tab
          THEN the focus should be on the last tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'vertical');

      await d.getTab(0).focus();
      await d.getTab(0).press('ArrowUp');
      await expect(d.getTab(2)).toBeFocused();
    });

    test(`WHEN triggering the right arrow key or left arrow key on the first tab
          THEN the focus should stay on the first tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'vertical');

      await d.getTab(0).focus();
      await d.getTab(0).press('ArrowRight');
      await expect(d.getTab(0)).toBeFocused();

      await d.getTab(0).press('ArrowLeft');
      await expect(d.getTab(0)).toBeFocused();
    });

    test(`WHEN triggering the 'home' key on the third tab
          THEN the focus should be on the first tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'vertical');

      await d.getTab(2).focus();
      await d.getTab(2).press('Home');
      await expect(d.getTab(0)).toBeFocused();
    });
  });

  test.describe('GIVEN 3 tabs with the manual behavior', () => {
    test(`WHEN clicking the first one and triggering the right arrow key and then "enter"
          THEN the middle panel should be selected`, async ({ page }) => {
      const { driver: d } = await setup(page, 'manual');

      await d.getTab(0).click();
      await d.getTab(0).press('ArrowRight');
      await expect(d.getTab(1)).toBeFocused();
      await expect(d.getTabPanel()).toHaveId(/_0/);
      await d.getTab(1).press('Enter');
      await expect(d.getTabPanel()).toHaveId(/_1/);
    });

    test(`WHEN focusing the first one and triggering the right arrow key and then "space"
          THEN the middle tab should be selected`, async ({ page }) => {
      const { driver: d } = await setup(page, 'manual');
      await d.getTab(0).focus();
      await d.getTab(0).press('ArrowRight');
      await expect(d.getTab(1)).toBeFocused();

      await d.getTab(1).press('Space');

      await expect(d.getTab(1)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getTabPanel()).toContainText('Carl Joachim Andersen');
    });
  });

  test(`GIVEN 3 tabs with the automatic behavior
        WHEN the right arrow key moves the focus from "Maria" to "Carl"
        THEN "Carl" should be selected`, async ({ page }) => {
    await setup(page, 'automatic');

    await page.getByRole('tab', { name: 'Maria' }).focus();
    await page.keyboard.press('ArrowRight');

    await expect(page.getByRole('tab', { name: 'Carl' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test.describe('GIVEN 3 tabs with "Carl" selected', () => {
    test(`WHEN triggering the Tab key on the button before the tabs
          THEN the focus should be on "Carl"`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-focus');
      await page.getByRole('button', { name: 'Before the tabs' }).focus();

      await page.keyboard.press('Tab');

      await expect(d.getTab(1)).toBeFocused();
    });

    test(`WHEN triggering the Tab key on "Carl"
          THEN the focus should be on Carl's panel`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-focus');
      await d.getTab(1).focus();

      await page.keyboard.press('Tab');

      await expect(d.getTabPanel()).toBeFocused();
      await expect(d.getTabPanel()).toHaveText("Carl's panel");
    });

    test(`WHEN triggering the Shift+Tab keys on Carl's panel
          THEN the focus should be back on "Carl"`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-focus');
      await d.getTabPanel().focus();

      await page.keyboard.press('Shift+Tab');

      await expect(d.getTab(1)).toBeFocused();
    });
  });
});

test.describe('Props', () => {
  test(`GIVEN 3 tabs with the selected prop on "Carl"
        WHEN loading the component
        THEN "Carl" should be selected and its panel should show`, async ({ page }) => {
    const { driver: d } = await setup(page, 'selected-prop');

    await expect(d.getTab(1)).toHaveAttribute('aria-selected', 'true');
    await expect(d.getTabPanel()).toContainText('Carl Joachim Andersen');
  });

  test(`GIVEN 3 tabs with the selected prop on Carl's panel
        WHEN loading the component
        THEN Carl's panel should show and "Carl" should be selected`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-panel-selected');

    await expect(d.getTabPanel()).toHaveText("Carl's panel");
    await expect(d.getTab(1)).toHaveAttribute('aria-selected', 'true');
  });

  test(`GIVEN 3 tabs
      WHEN changing the selected index programmatically to the middle
      THEN render the middle panel`, async ({ page }) => {
    const { driver: d } = await setup(page, 'programmatic');

    await expect(d.getTabPanel()).toHaveId(/_0/);
    await page.getByRole('button', { name: /Select Tab 1/i }).click();
    await expect(d.getTabPanel()).toHaveId(/_1/);
  });

  test.describe('GIVEN 3 tabs with bind:selectedIndex', () => {
    test(`WHEN bind:selectedIndex goes from 1 to 2
          THEN Carl's panel should show, then Ida's`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-bind-selected-index');
      await expect(d.getTabPanel()).toHaveText("Carl's panel");

      await page.getByRole('button', { name: 'Select Ida' }).click();

      await expect(d.getTabPanel()).toHaveText("Ida's panel");
    });

    test(`WHEN clicking "Ida"
          THEN bind:selectedIndex should be 2`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-bind-selected-index');

      await d.getTab(2).click();

      await expect(page.getByTestId('bound-index')).toHaveText('bind:selectedIndex is 2');
    });
  });

  test(`GIVEN 3 tabs with a selectedTabId prop
        WHEN it goes from "carl" to "ida"
        THEN Carl's panel should show, then Ida's`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-programmatic-tab-id');
    await expect(d.getTabPanel()).toHaveText("Carl's panel");

    await page.getByRole('button', { name: 'Select Ida' }).click();

    await expect(d.getTabPanel()).toHaveText("Ida's panel");
  });

  test.describe('GIVEN 3 tabs with custom tab ids and bind:selectedTabId', () => {
    test(`WHEN clicking on the second tab
          THEN the second panel should be displayed
          AND the selectedTabId should match the second tab id`, async ({ page }) => {
      const { driver: d } = await setup(page, 'selected-tab-id');

      await d.getTab(1).click();
      await expect(d.getTabPanel()).toHaveId(/id-1/i);
      await expect(page.locator('p', { hasText: 'Selected Tab Id' })).toHaveText(
        'Selected Tab Id: id-1',
      );
    });

    test(`WHEN bind:selectedTabId goes from "carl" to "ida"
          THEN Carl's panel should show, then Ida's`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-bind-selected-tab-id');
      await expect(d.getTabPanel()).toHaveText("Carl's panel");

      await page.getByRole('button', { name: 'Select Ida' }).click();

      await expect(d.getTabPanel()).toHaveText("Ida's panel");
    });
  });
});

test.describe('Handlers', () => {
  test(`GIVEN 3 tabs
        WHEN clicking the middle one
        THEN onSelectedIndexChange should be called`, async ({ page }) => {
    const { driver: d } = await setup(page, 'on-selected-index-change');

    await expect(page.getByText(/Selected Index/i)).toContainText('0');
    await d.getTab(1).click();
    await expect(page.getByText(/Selected Index/i)).toContainText('1');
  });

  test.describe('GIVEN 2 tabs with onSelectedIndexChange$ and onSelectedTabIdChange$', () => {
    test(`WHEN clicking "Carl" once
          THEN onSelectedIndexChange$ should run once, with 1, and not on page load`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-change-callbacks');

      await d.getTab(1).click();

      await expect(d.getTab(1)).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByTestId('index-calls')).toHaveText(
        'onSelectedIndexChange$ calls: [1]',
      );
    });

    test(`WHEN clicking "Carl" once
          THEN onSelectedTabIdChange$ should run once, with "carl", and not on page load`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-change-callbacks');

      await d.getTab(1).click();

      await expect(d.getTab(1)).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByTestId('tab-id-calls')).toHaveText(
        'onSelectedTabIdChange$ calls: ["carl"]',
      );
    });
  });

  test.describe('GIVEN a tab with a custom onClick$ handler', () => {
    test(`WHEN tab is clicked on
          THEN the handler should be called`, async ({ page }) => {
      const { driver: d } = await setup(page, 'on-click');

      await expect(d.getTab(0)).toContainText('Maria');
      await d.getTab(0).click();
      await expect(d.getTab(0)).toContainText('Jack');
    });

    test(`WHEN clicking the tab
          THEN it should be selected and the handler should be called once`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-tab-props');

      await d.getTab(1).click();

      await expect(d.getTab(1)).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByTestId('carl-clicks')).toHaveText(
        "Carl's onClick$ calls: 1",
      );
    });
  });
});

test.describe('Disabled tabs', () => {
  test.describe('GIVEN 4 tabs and the first and third are disabled', () => {
    test(`WHEN loading the component
          THEN the selected tab should be the second`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await expect(d.getTab(0)).toBeDisabled();
      await expect(d.getTabPanel()).toHaveId(/_1/);
    });

    test(`WHEN triggering the right arrow key on the second tab
          THEN the focus should be on the fourth tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await d.getTab(1).focus();
      await d.getTab(1).press('ArrowRight');
      await expect(d.getTab(3)).toBeFocused();
    });

    test(`WHEN triggering the right arrow key on the last tab
          THEN the focus should be on the second tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await d.getTab(3).focus();
      await d.getTab(3).press('ArrowRight');
      await expect(d.getTab(1)).toBeFocused();
    });

    test(`WHEN triggering the left arrow key on the fourth tab
          THEN the focus should be on the second tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await d.getTab(3).focus();
      await d.getTab(3).press('ArrowLeft');
      await expect(d.getTab(1)).toBeFocused();
    });

    test(`WHEN triggering the 'home' key on the fourth tab
          THEN the focus should be on the second tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await d.getTab(3).focus();
      await d.getTab(3).press('Home');
      await expect(d.getTab(1)).toBeFocused();
    });

    test(`WHEN triggering the 'end' key on the second tab
          THEN the focus should be on the fourth tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await d.getTab(1).focus();
      await d.getTab(1).press('End');
      await expect(d.getTab(3)).toBeFocused();
    });

    test(`WHEN the disabled first tab is clicked before the fourth
          THEN only the fourth tab should be selected`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await d.getTab(0).click({ force: true });
      await d.getTab(3).click();

      await expect(d.getTab(3)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getTab(0)).toHaveAttribute('aria-selected', 'false');
    });
  });

  test(`GIVEN 4 tabs with tab 3 selected and tabs 3 and 4 disabled
        WHEN loading the component
        THEN the selected tab should be the second tab`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-disabled-selected');

    await expect(d.getTab(2)).toBeDisabled();
    await expect(d.getTab(1)).toHaveAttribute('aria-selected', 'true');
    await expect(d.getTabPanel()).toHaveText('Tab 2 Panel');
  });

  test(`GIVEN 4 disabled tabs
      WHEN loading the component
      THEN no panel or tab should be selected`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-all-disabled');

    await expect(d.getAllTabs()).toHaveCount(4);
    await expect(page.getByRole('tab', { selected: true })).toHaveCount(0);
    await expect(d.getAllTabPanels()).toHaveCount(4);
    await expect(d.getTabPanel()).toHaveCount(0);
  });
});

test.describe('Dynamic Tabs', () => {
  test.describe('GIVEN 3 tabs', () => {
    test(`WHEN removing the last one dynamically
          THEN only 2 should remain`, async ({ page }) => {
      const { driver: d } = await setup(page, 'dynamic');

      await d.getTab(2).getByText('x').click();
      await expect(d.getAllTabs()).toHaveCount(2);
    });

    test(`WHEN selecting 3rd
          AND removing 1st dynamically
          AND clicking 2nd (now 1st)
          THEN the correct tab should be displayed`, async ({ page }) => {
      const { driver: d } = await setup(page, 'dynamic');

      await d.getTab(2).click();
      await expect(d.getTabPanel()).toHaveId(/_2/);

      await d.getTab(0).getByText('x').click();
      await expect(d.getAllTabs()).toHaveCount(2);

      await d.getTab(0).click();
      await expect(d.getTabPanel()).toHaveId(/_0/);
    });

    test(`WHEN clicking on the last one and then removing it
          THEN the second tab should be shown`, async ({ page }) => {
      const { driver: d } = await setup(page, 'dynamic');

      await d.getTab(2).click();
      await expect(d.getTabPanel()).toHaveId(/_2/);

      await d.getTab(2).getByText('x').click();
      await expect(d.getTabPanel()).toHaveId(/_1/);
      await expect(d.getTabPanel()).toHaveText(/Tab 2/);
    });

    test(`WHEN clicking on the 3rd one and then removing the 2nd
          THEN the third tab should be shown`, async ({ page }) => {
      const { driver: d } = await setup(page, 'dynamic');

      await d.getTab(2).click();
      await d.getTab(1).getByText('x').click();
      await expect(d.getTabPanel()).toHaveText(/Tab 3/);
      await expect(d.getTabPanel()).toHaveId(/_1/);
    });

    test(`WHEN selecting "Carl" and adding 1 tab before it
          THEN "Carl" should remain selected and show its panel`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-add-tab');
      await d.getTab(1).click();
      await expect(d.getTab(1)).toHaveAttribute('aria-selected', 'true');

      await page.getByRole('button', { name: 'Add a tab before' }).click();

      await expect(d.getAllTabs()).toHaveCount(4);
      await expect(d.getTab(2)).toHaveText('Carl');
      await expect(d.getTab(2)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getTabPanel()).toHaveText("Carl's panel");
    });
  });
});

test.describe('User-defined reusable TabList/Tab/TabPanel components', () => {
  test(`GIVEN custom tab components
        WHEN loading the component and clicking the second tab
        THEN they should show the first panel, then the panel of the clicked tab`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'reusable');
    await expect(d.getAllTabs()).toHaveCount(3);
    await expect(d.getTabPanel()).toContainText('Maria Theresia Ahlefeldt');

    await d.getTab(1).click();

    await expect(d.getTabPanel()).toContainText('Carl Joachim Andersen');
  });

  test(`GIVEN custom tab components with the automatic behavior
        WHEN the arrow keys move the focus
        THEN they should select the tab that takes focus`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-reusable-automatic');

    await expect(async () => {
      await d.getTab(0).focus();
      await page.keyboard.press('ArrowRight');
      await expect(d.getTab(1)).toHaveAttribute('aria-selected', 'true', {
        timeout: 1000,
      });
    }).toPass();

    await expect(d.getTab(1)).toBeFocused();
    await expect(d.getTabPanel()).toHaveText("Carl's panel");
  });
});

test.describe('A11y', () => {
  test.describe('GIVEN 3 tabs', () => {
    test(`WHEN loading the component
          THEN axe should find no violations`, async ({ page }) => {
      const { driver: d } = await setup(page, 'first');
      await expect(d.getTabsRoot()).toBeVisible();
      const axeResults = await new AxeBuilder({ page })
        .include('[data-qui-tabs-root]')
        .analyze();
      expect(axeResults.violations).toEqual([]);
    });

    test(`WHEN clicking "Carl"
          THEN it should point to the panel about Carl, and that panel should be named "Carl"`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'manual');

      await d.getTab(1).click();

      const controlledPanelId = await d.getTab(1).getAttribute('aria-controls');
      await expect(page.locator(`[id="${controlledPanelId}"]`)).toContainText(
        'Carl Joachim Andersen',
      );
      await expect(d.getTabPanel()).toHaveAccessibleName('Carl');
    });
  });

  test(`GIVEN 3 vertical tabs
        WHEN loading the component
        THEN the tab list should have aria-orientation "vertical"`, async ({ page }) => {
    test.fail();
    const { driver: d } = await setup(page, 'vertical');

    await expect(d.getTabList()).toHaveAttribute('aria-orientation', 'vertical');
  });
});

test.describe('Styles', () => {
  test(`GIVEN 3 tabs
        WHEN clicking "Carl"
        THEN its data-state should be "selected" and Maria's should be "unselected"`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'manual');

    await d.getTab(1).click();

    await expect(d.getTab(1)).toHaveAttribute('data-state', 'selected');
    await expect(d.getTab(0)).toHaveAttribute('data-state', 'unselected');
  });

  test(`GIVEN 3 tabs with a selectedClassName
        WHEN clicking "Carl"
        THEN it should have the class and "Maria" should lose it`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-tab-props');
    await expect(d.getTab(0)).toHaveClass(/is-selected/);

    await d.getTab(1).click();

    await expect(d.getTab(1)).toHaveClass(/is-selected/);
    await expect(d.getTab(0)).not.toHaveClass(/is-selected/);
  });
});
