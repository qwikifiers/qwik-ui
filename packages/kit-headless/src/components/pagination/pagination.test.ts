import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createTestDriver } from './pagination.driver';

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/pagination/${exampleName}`);

  const driver = createTestDriver(page.getByRole('navigation', { name: 'pagination' }));

  return { driver };
}

test.describe('Mouse Behavior', () => {
  test.describe('GIVEN a pagination on page 1 of 10', () => {
    test('WHEN page 2 is clicked THEN page 2 should become the current page instead of page 1', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getPageButton(2).click();

      await expect(d.getPageButton(2)).toHaveAttribute('aria-current', 'true');
      await expect(d.getPageButton(1)).not.toHaveAttribute('aria-current', 'true');
    });

    test("WHEN rendered THEN the current page's button should be disabled", async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getPageButton(1)).toHaveAttribute('aria-current', 'true');
      await expect(d.getPageButton(1)).toBeDisabled();
    });

    test('WHEN NEXT is clicked THEN page 2 should become the current page', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getNextButton().click();

      await expect(d.getPageButton(2)).toHaveAttribute('aria-current', 'true');
    });

    test('WHEN page 3 is clicked and then PREV THEN page 2 should become the current page', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.getPageButton(3).click();
      await expect(d.getPageButton(3)).toHaveAttribute('aria-current', 'true');

      await d.getPreviousButton().click();

      await expect(d.getPageButton(2)).toHaveAttribute('aria-current', 'true');
    });

    test('WHEN rendered THEN PREV should be disabled', async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getPreviousButton()).toBeDisabled();
    });

    test('WHEN the last page is clicked THEN NEXT should be disabled', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getPageButton(10).click();

      await expect(d.getPageButton(10)).toHaveAttribute('aria-current', 'true');
      await expect(d.getNextButton()).toBeDisabled();
    });
  });
});

test.describe('Keyboard Behavior', () => {
  test.describe('GIVEN a pagination on page 1 of 10', () => {
    test('WHEN page 2 is focused and Enter is pressed THEN page 2 should become the current page', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getPageButton(2).press('Enter');

      await expect(d.getPageButton(2)).toHaveAttribute('aria-current', 'true');
    });

    test('WHEN NEXT is focused and Space is pressed THEN page 2 should become the current page', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getNextButton().press('Space');

      await expect(d.getPageButton(2)).toHaveAttribute('aria-current', 'true');
    });
  });
});

test.describe('Page ranges', () => {
  test.describe('GIVEN a pagination on page 1 of 10', () => {
    test('WHEN rendered THEN it should show 1 2 3 4 ... 10, with no ellipsis at the start', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getItems()).toHaveText(['1', '2', '3', '4', '...', '10']);
    });

    test('WHEN page 4 is clicked THEN it should show 1 ... 3 4 5 ... 10, with page 4 and its neighbors between two ellipses', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getPageButton(4).click();

      await expect(d.getPageButton(4)).toHaveAttribute('aria-current', 'true');
      await expect(d.getItems()).toHaveText(['1', '...', '3', '4', '5', '...', '10']);
    });

    test('WHEN page 10 is clicked THEN it should show 1 ... 7 8 9 10, with no ellipsis at the end', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getPageButton(10).click();

      await expect(d.getPageButton(10)).toHaveAttribute('aria-current', 'true');
      await expect(d.getItems()).toHaveText(['1', '...', '7', '8', '9', '10']);
    });
  });

  test('GIVEN a pagination on page 5 of 10 with siblingCount set to 2 WHEN rendered THEN it should show 1 ... 3 4 5 6 7 ... 10, with two neighbors on each side', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-sibling-count');

    await expect(d.getItems()).toHaveText([
      '1',
      '...',
      '3',
      '4',
      '5',
      '6',
      '7',
      '...',
      '10',
    ]);
  });
});

test.describe('Handlers', () => {
  test('GIVEN a pagination on page 1 of 10 WHEN page 3 is clicked and then NEXT THEN onPageChange$ should run once per click, with 3 and then 4', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-controlled');

    await d.getPageButton(3).click();
    await expect(page.getByTestId('page-changes')).toHaveText('onPageChange$ calls: [3]');

    await d.getNextButton().click();

    await expect(d.getPageButton(4)).toHaveAttribute('aria-current', 'true');
    await expect(page.getByTestId('page-changes')).toHaveText(
      'onPageChange$ calls: [3,4]',
    );
  });
});

test.describe('Reactive values', () => {
  test.describe('GIVEN a pagination on page 1 of 10', () => {
    test('WHEN the parent sets selectedPage to 7 THEN page 7 should become the current page, and 1 ... 6 7 8 ... 10 should show', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-controlled');

      await page.getByRole('button', { name: 'Go to page 7' }).click();

      await expect(d.getPageButton(7)).toHaveAttribute('aria-current', 'true');
      await expect(d.getItems()).toHaveText(['1', '...', '6', '7', '8', '...', '10']);
    });

    test('WHEN the parent sets totalPages to 5 THEN 1 2 3 4 5 should show', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-controlled');

      await page.getByRole('button', { name: 'Show 5 pages' }).click();

      await expect(d.getItems()).toHaveText(['1', '2', '3', '4', '5']);
    });
  });
});

test.describe('Props', () => {
  test('GIVEN a disabled pagination WHEN rendered THEN no page, PREV or NEXT button should be enabled', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'disabled');

    await expect(d.getPageButton(2)).toBeDisabled();
    await expect(d.getNextButton()).toBeDisabled();
    await expect(d.getRoot().getByRole('button', { disabled: false })).toHaveCount(0);
  });

  test('GIVEN a pagination with hidePrevButton and hideNextButton WHEN rendered THEN no PREV or NEXT button should show', async ({
    page,
  }) => {
    test.fail();
    const { driver: d } = await setup(page, 'hide-prev-next-buttons');

    await expect(d.getPageButton(1)).toBeVisible();
    await expect(d.getPreviousButton()).toBeHidden();
    await expect(d.getNextButton()).toBeHidden();
  });

  test('GIVEN a pagination with customArrowTexts set to LEFT and RIGHT WHEN rendered THEN LEFT and RIGHT should show instead of PREV and NEXT', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'custom-button-labels');

    await expect(d.getPreviousButton('LEFT')).toBeVisible();
    await expect(d.getNextButton('RIGHT')).toBeVisible();
    await expect(d.getPreviousButton()).toHaveCount(0);
    await expect(d.getNextButton()).toHaveCount(0);
  });

  test('GIVEN a pagination with prefix and suffix slots WHEN rendered THEN the prefix should show at the start of PREV, and the suffix at the end of NEXT', async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'custom-arrows');

    await expect(d.getPreviousButton()).toHaveText('👈 PREV');
    await expect(d.getNextButton()).toHaveText('NEXT 👉');
  });
});

test.describe('Styles', () => {
  test.describe('GIVEN a pagination with every styling prop set', () => {
    test('WHEN rendered THEN class should go on the nav, defaultClass on the pages, selectedClass on the current page and dividerClass on the ellipsis', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-styling');

      await expect(d.getRoot()).toContainClass('pagination-root');
      await expect(d.getPageButton(2)).toContainClass('page');
      await expect(d.getPageButton(2)).not.toContainClass('current-page');
      await expect(d.getPageButton(1)).toContainClass('current-page');
      await expect(d.getEllipses()).toContainClass('ellipsis');
    });

    test('WHEN page 2 is clicked THEN selectedClass should move from page 1 to page 2', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-styling');

      await d.getPageButton(2).click();

      await expect(d.getPageButton(2)).toContainClass('current-page');
      await expect(d.getPageButton(1)).not.toContainClass('current-page');
    });

    test('WHEN rendered THEN prevButtonClass should go on PREV, and nextButtonClass on NEXT', async ({
      page,
    }) => {
      test.fail();
      const { driver: d } = await setup(page, 'test-styling');

      await expect(d.getPreviousButton()).toContainClass('previous-button');
      await expect(d.getNextButton()).toContainClass('next-button');
    });

    test('WHEN rendered THEN gap should space the items 20px apart', async ({ page }) => {
      test.fail();
      const { driver: d } = await setup(page, 'test-styling');

      await expect(d.getRoot()).toHaveCSS('column-gap', '20px');
    });
  });
});

test.describe('A11y', () => {
  test.describe('GIVEN a pagination on page 1 of 10', () => {
    test('WHEN rendered THEN axe should find no violations', async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await expect(d.getPageButton(1)).toBeVisible();

      const results = await new AxeBuilder({ page })
        .include('nav[aria-label="pagination"]')
        .analyze();

      expect(results.violations).toEqual([]);
    });

    test('WHEN a screen reader reads page 2 THEN it should announce Page 2 of 10', async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getPageButton(2)).toHaveAccessibleName('Page 2 of 10');
    });

    test('WHEN a screen reader reads PREV and NEXT THEN it should announce previous and next, not prevAriaLabel and nextAriaLabel', async ({
      page,
    }) => {
      test.fail();
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getPreviousButton()).toHaveAccessibleName(/\bprev(ious)?\b/i);
      await expect(d.getNextButton()).toHaveAccessibleName(/\bnext\b/i);
    });
  });
});
