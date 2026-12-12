import { expect, test, type Page } from '@playwright/test';
import { createTestDriver } from './accordion.driver';

async function setup(page: Page, exampleName: string) {
  await page.goto(`headless/accordion/${exampleName}`);

  const driver = createTestDriver(page);

  return {
    driver,
  };
}

async function collapsibleSetup(page: Page, exampleName: string) {
  const { driver: d } = await setup(page, exampleName);

  const firstItem = d.getItemAt(0);
  const firstTrigger = d.getTriggerAt(0);
  const firstContent = d.getContentAt(0);

  return {
    firstItem,
    firstTrigger,
    firstContent,
    d,
  };
}

test.describe('Mouse Behavior', () => {
  test(`GIVEN a collapsible in an accordion
        WHEN clicking on the trigger
        THEN the content should be visible
        AND aria-expanded is true`, async ({ page }) => {
    const { firstContent, firstTrigger } = await collapsibleSetup(page, 'hero');

    await firstTrigger.click();

    await expect(firstContent).toBeVisible();
    await expect(firstTrigger).toHaveAttribute('aria-expanded', 'true');
  });

  test.describe('GIVEN an open collapsible in an accordion', () => {
    test(`WHEN clicking on the trigger
          THEN the content should be hidden
          AND aria-expanded is false`, async ({ page }) => {
      const { firstContent, firstTrigger, d } = await collapsibleSetup(page, 'hero');

      await d.openCollapsible('click', 0);
      await expect(firstContent).toBeVisible();

      await firstTrigger.click();

      await expect(firstContent).toBeHidden();
      await expect(firstTrigger).toHaveAttribute('aria-expanded', 'false');
    });

    test(`WHEN clicking on the trigger of another collapsible
          THEN that collapsible should open
          AND the first one should close`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.openCollapsible('click', 0);

      await d.getTriggerAt(1).click();

      await expect(d.getContentAt(1)).toBeVisible();
      await expect(d.getContentAt(0)).toBeHidden();
      await expect(d.getTriggerAt(0)).toHaveAttribute('aria-expanded', 'false');
    });
  });
});

test.describe('Keyboard Behavior', () => {
  test.describe('GIVEN a collapsible in an accordion', () => {
    test(`WHEN pressing the space key
          THEN the content should be visible
          AND aria-expanded is true`, async ({ page }) => {
      const { firstContent, firstTrigger } = await collapsibleSetup(page, 'hero');

      await firstTrigger.press('Space');

      await expect(firstContent).toBeVisible();
      await expect(firstTrigger).toHaveAttribute('aria-expanded', 'true');
    });

    test(`WHEN pressing the enter key
          THEN the content should be visible
          AND aria-expanded is true`, async ({ page }) => {
      const { firstContent, firstTrigger } = await collapsibleSetup(page, 'hero');

      await firstTrigger.press('Enter');

      await expect(firstContent).toBeVisible();
      await expect(firstTrigger).toHaveAttribute('aria-expanded', 'true');
    });
  });

  test.describe('GIVEN an open collapsible in an accordion', () => {
    test(`WHEN pressing the space key
          THEN the content should be hidden
          AND aria-expanded is false`, async ({ page }) => {
      const { firstContent, firstTrigger, d } = await collapsibleSetup(page, 'hero');
      await d.openCollapsible('Space', 0);
      await firstTrigger.press('Space');

      await expect(firstContent).toBeHidden();
      await expect(firstTrigger).toHaveAttribute('aria-expanded', 'false');
    });

    test(`WHEN pressing the enter key
          THEN the content should be hidden
          AND aria-expanded is false`, async ({ page }) => {
      const { firstContent, firstTrigger, d } = await collapsibleSetup(page, 'hero');
      await d.openCollapsible('Enter', 0);
      await firstTrigger.press('Enter');

      await expect(firstContent).toBeHidden();
      await expect(firstTrigger).toHaveAttribute('aria-expanded', 'false');
    });
  });

  test.describe('GIVEN an Accordion and the first item is focused', () => {
    test(`WHEN pressing the down arrow key
          THEN the second item should be focused`, async ({ page }) => {
      const { d } = await collapsibleSetup(page, 'hero');
      await d.getTriggerAt(0).focus();
      await d.getTriggerAt(0).press('ArrowDown');

      await expect(d.getTriggerAt(1)).toBeFocused();
    });

    test(`WHEN pressing the up arrow key
          THEN the last item should be focused`, async ({ page }) => {
      const { d } = await collapsibleSetup(page, 'hero');
      await d.getTriggerAt(0).focus();
      await d.getTriggerAt(0).press('ArrowUp');
      await expect(d.getTriggerAt(2)).toBeFocused();
    });

    test(`WHEN pressing the end key
          THEN the last item should be focused`, async ({ page }) => {
      const { d } = await collapsibleSetup(page, 'hero');
      //initial
      await d.getTriggerAt(0).focus();
      await d.getTriggerAt(0).press('End');

      await expect(d.getTriggerAt(2)).toBeFocused();
    });
  });

  test(`GIVEN an Accordion and the second item is focused
        WHEN pressing the up arrow key
        THEN the first item should be focused`, async ({ page }) => {
    const { d } = await collapsibleSetup(page, 'hero');
    //initial
    await d.getTriggerAt(0).focus();
    await d.getTriggerAt(0).press('ArrowDown');

    await expect(d.getTriggerAt(1)).toBeFocused();

    await d.getTriggerAt(1).press('ArrowUp');
    await expect(d.getTriggerAt(0)).toBeFocused();
  });

  test.describe('GIVEN an Accordion and the last item is focused', () => {
    test(`WHEN pressing the down arrow key
          THEN the first item should be focused`, async ({ page }) => {
      const { d } = await collapsibleSetup(page, 'hero');
      //initial
      await d.getTriggerAt(0).focus();
      await d.getTriggerAt(0).press('End');
      await expect(d.getTriggerAt(2)).toBeFocused();

      await d.getTriggerAt(2).press('ArrowDown');
      await expect(d.getTriggerAt(0)).toBeFocused();
    });

    test(`WHEN pressing the home key
          THEN the first item should be focused`, async ({ page }) => {
      const { d } = await collapsibleSetup(page, 'hero');
      //initial
      await d.getTriggerAt(0).focus();
      await d.getTriggerAt(0).press('End');
      await expect(d.getTriggerAt(2)).toBeFocused();

      await d.getTriggerAt(2).press('Home');
      await expect(d.getTriggerAt(0)).toBeFocused();
    });
  });

  test(`GIVEN an Accordion whose triggers have their own onKeyDown$
        AND the first item is focused
        WHEN pressing the down arrow key
        THEN the second item should be focused
        AND the onKeyDown$ should run`, async ({ page }) => {
    test.fail();
    const { driver: d } = await setup(page, 'test-trigger-keydown');
    await d.getTriggerAt(0).focus();
    await d.getTriggerAt(0).press('ArrowDown');

    await expect(d.getTriggerAt(1)).toBeFocused();
    await expect(page.getByTestId('last-key')).toHaveText('Last key: ArrowDown');
  });
});

test.describe('Disabled', () => {
  test(`GIVEN a disabled Accordion
        WHEN rendering the accordion
        THEN every trigger should be disabled`, async ({ page }) => {
    const { driver: d } = await setup(page, 'disabled-root');

    for (const index of [0, 1, 2, 3]) {
      await expect(d.getTriggerAt(index)).toBeDisabled();
    }
  });

  test.describe('GIVEN an Accordion and the 2nd item is disabled', () => {
    test(`WHEN rendering the accordion
          THEN the 2nd trigger should be disabled`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await expect(d.getTriggerAt(1)).toBeDisabled();
    });

    test(`WHEN pressing the down arrow key
          THEN it should skip the disabled item`, async ({ page }) => {
      const { d } = await collapsibleSetup(page, 'disabled');
      await d.getTriggerAt(0).focus();
      await d.getTriggerAt(0).press('ArrowDown');
      await expect(d.getTriggerAt(2)).toBeFocused();
    });

    test(`WHEN pressing the up arrow key
          THEN it should skip the disabled item`, async ({ page }) => {
      const { d } = await collapsibleSetup(page, 'disabled');
      await d.getTriggerAt(2).focus();
      await d.getTriggerAt(2).press('ArrowUp');
      await expect(d.getTriggerAt(0)).toBeFocused();
    });

    test(`WHEN pressing the tab key
          THEN it should skip the disabled item`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');
      await d.getTriggerAt(0).focus();
      await d.getTriggerAt(0).press('Tab');

      await expect(d.getTriggerAt(2)).toBeFocused();
    });
  });

  test(`GIVEN an Accordion and the last item is disabled
        WHEN pressing the end key
        THEN it should focus the last enabled item`, async ({ page }) => {
    const { d } = await collapsibleSetup(page, 'disabled');
    await d.getTriggerAt(0).focus();
    await d.getTriggerAt(0).press('End');
    await expect(d.getTriggerAt(2)).toBeFocused();
  });
});

test.describe('Aria', () => {
  test(`GIVEN a collapsible in an accordion with aria-controls
        WHEN a collapsible is rendered
        THEN the trigger's aria-controls should equal the content's id`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');
    await d.openCollapsible('Enter', 0);

    const contentId = await d.getContentAt(0).getAttribute('id');

    await expect(d.getTriggerAt(0)).toHaveAttribute('aria-controls', `${contentId}`);
  });

  test.describe('GIVEN an item in an accordion', () => {
    test(`WHEN the item is opened
          THEN its content should be a region named by its trigger`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.openCollapsible('Enter', 0);

      await expect(page.getByRole('region', { name: 'Trigger 1' })).toHaveText(
        'Inside Content 1',
      );
    });

    test(`WHEN an item is rendered
          THEN the item should have no aria-live`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getItemAt(0)).not.toHaveAttribute('aria-live');
    });

    test(`WHEN an item is rendered
          THEN its trigger should be inside an h3 by default`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(
        d.getItemAt(0).getByRole('heading', { level: 3 }).getByRole('button'),
      ).toHaveText('Trigger 1');
    });
  });

  test(`GIVEN an Accordion.Header with as="h4"
        WHEN an item is rendered
        THEN its trigger should be inside an h4`, async ({ page }) => {
    const { driver: d } = await setup(page, 'custom-heading');

    await expect(
      d.getItemAt(0).getByRole('heading', { level: 4 }).getByRole('button'),
    ).toHaveText('Trigger 1');
  });
});

test.describe('Multiple Accordion', () => {
  test(`GIVEN an Accordion with multiple collapsibles
        WHEN the first and second collapsibles are opened
        THEN both items should be visible
    `, async ({ page }) => {
    const { driver: d } = await setup(page, 'multiple');

    await d.openCollapsible('click', 0);
    await d.openCollapsible('click', 1);

    await expect(d.getContentAt(0)).toBeVisible();
    await expect(d.getContentAt(1)).toBeVisible();
  });

  test(`GIVEN an Accordion with multiple collapsibles
        AND an open prop on the second item
        WHEN the page loads
        THEN the second item should be open`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-multiple-open');

    await expect(d.getContentAt(1)).toBeVisible();
    await expect(d.getTriggerAt(1)).toHaveAttribute('aria-expanded', 'true');
  });
});

test.describe('Non-collapsible', () => {
  test.describe('GIVEN a non-collapsible Accordion', () => {
    test(`WHEN the first item is opened
          AND its trigger is clicked again
          THEN the first item should stay open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-non-collapsible');
      await d.openCollapsible('click', 0);

      await d.getTriggerAt(0).click();
      await expect(page.getByTestId('clicks')).toHaveText('Clicks: 2');

      await expect(d.getContentAt(0)).toBeVisible();
      await expect(d.getTriggerAt(0)).toHaveAttribute('aria-expanded', 'true');
    });

    test(`WHEN the first item is opened
          AND the second trigger is clicked
          THEN the second item should be open
          AND the first item should be closed`, async ({ page }) => {
      const { driver: d } = await setup(page, 'collapsible');
      await d.openCollapsible('click', 0);

      await d.getTriggerAt(1).click();

      await expect(d.getContentAt(1)).toBeVisible();
      await expect(d.getContentAt(0)).toBeHidden();
    });

    test(`WHEN the first item is opened
          THEN its trigger should have aria-disabled="true"`, async ({ page }) => {
      test.fail();
      const { driver: d } = await setup(page, 'collapsible');
      await d.openCollapsible('click', 0);

      await expect(d.getTriggerAt(0)).toHaveAttribute('aria-disabled', 'true');
    });
  });
});

test.describe('Initial values', () => {
  test(`GIVEN an Accordion with a value prop
  WHEN the value data matches opening the second item
  THEN the second collapsible content should be open on initial load
`, async ({ page }) => {
    const { driver: d } = await setup(page, 'initial');

    await expect(d.getContentAt(1)).toBeVisible();
  });
});

test.describe('Reactive values', () => {
  test.describe('GIVEN an Accordion with a bind:value prop', () => {
    test(`WHEN selecting the third item
          THEN the bind:value signal should update to the third item`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'reactive');

      await expect(page.getByRole('paragraph')).toHaveText(
        'Current open item: Not selected',
      );

      await d.getTriggerAt(2).click();

      await expect(page.getByRole('paragraph')).toHaveText('Current open item: item-3');
    });

    test(`WHEN selecting the third item
          AND updating the bind:value signal to the first item
          AND selecting the third item again
          THEN only the last opened item should be open after each step`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'programmatic');

      // this tests whether the bind:value signal is in sync with the selected index
      await d.getTriggerAt(2).click();
      await expect(d.getContentAt(2)).toBeVisible();

      await page.getByRole('button', { name: 'Toggle first item' }).click();

      await expect(d.getContentAt(0)).toBeVisible();
      await expect(d.getContentAt(2)).toBeHidden();

      await d.getTriggerAt(2).click();
      await expect(d.getContentAt(2)).toBeVisible();
      await expect(d.getContentAt(0)).toBeHidden();
    });

    test(`WHEN the signal data matches opening the first item
          THEN the first collapsible content should be visible`, async ({ page }) => {
      const { driver: d } = await setup(page, 'programmatic');

      await d.locator.getByRole('button', { name: 'Toggle first item' }).click();

      await expect(d.getContentAt(0)).toBeVisible();
    });
  });

  test.describe('GIVEN an open Accordion with a bind:value prop', () => {
    test(`WHEN the signal changes to null
          THEN the first item content should be collapsed`, async ({ page }) => {
      const { driver: d } = await setup(page, 'programmatic');

      await d.locator.getByRole('button', { name: 'Toggle first item' }).click();

      await expect(d.getContentAt(0)).toBeVisible();

      await d.locator.getByRole('button', { name: 'Toggle first item' }).click();

      await expect(d.getContentAt(0)).toBeHidden();
    });

    test(`WHEN clicking the trigger of the open item
          THEN the item should close
          AND the bind:value signal should be null`, async ({ page }) => {
      test.fail();
      const { driver: d } = await setup(page, 'reactive');
      await d.openCollapsible('click', 2);
      await expect(page.getByRole('paragraph')).toHaveText('Current open item: item-3');

      await d.getTriggerAt(2).click();

      await expect(d.getContentAt(2)).toBeHidden();
      await expect(page.getByRole('paragraph')).toHaveText(
        'Current open item: Not selected',
      );
    });
  });

  test.describe('GIVEN an Accordion with a bind:value signal set to the second item', () => {
    test(`WHEN the page loads
          THEN the second item should be open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-bind-value');

      await expect(d.getContentAt(1)).toBeVisible();
      await expect(d.getTriggerAt(1)).toHaveAttribute('aria-expanded', 'true');
    });

    test(`WHEN selecting the first item
          THEN the second item should close
          AND the bind:value signal should update to the first item`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-bind-value');
      await expect(d.getContentAt(1)).toBeVisible();

      await d.getTriggerAt(0).click();

      await expect(d.getContentAt(0)).toBeVisible();
      await expect(d.getContentAt(1)).toBeHidden();
      await expect(page.getByTestId('open-item')).toHaveText('Open item: item-1');
    });
  });
});

test.describe('Handlers', () => {
  test.describe('GIVEN a collapsible with an onChange$ prop', () => {
    test(`WHEN the content is opened
          THEN the handler should be called`, async ({ page }) => {
      const { driver: d } = await setup(page, 'on-change');

      const countText = d.locator.getByRole('paragraph').first();
      await expect(countText).toHaveText('Called change count: 0');
      await d.openCollapsible('click', 0);

      await expect(countText).toHaveText('Called change count: 1');
    });

    test(`WHEN selecting the third item
          THEN the value from the handler should be the latest selected value`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'on-change');

      const countText = d.locator.getByRole('paragraph').last();
      await d.openCollapsible('click', 2);
      await expect(countText).toHaveText('Changed to: item-3');
    });
  });
});

test.describe('CSR', () => {
  test(`GIVEN an Accordion
        WHEN it is client-side rendered
        THEN an Accordion trigger should be visible
  `, async ({ page }) => {
    const { driver: d } = await setup(page, 'csr');

    await d.locator.getByRole('button', { name: 'Render Accordion' }).click();
    await expect(d.getTriggerAt(0)).toBeVisible();
  });

  test(`GIVEN a CSR Accordion
        WHEN a trigger is clicked
        THEN the associated item content should be visible
`, async ({ page }) => {
    const { driver: d } = await setup(page, 'csr');

    await d.locator.getByRole('button', { name: 'Render Accordion' }).click();
    await expect(d.getTriggerAt(0)).toBeVisible();

    await d.getTriggerAt(0).click();
    await expect(d.getContentAt(0)).toBeVisible();
  });

  test(`GIVEN an open CSR Accordion
        WHEN the trigger is clicked
        THEN the item should be closed
`, async ({ page }) => {
    const { driver: d } = await setup(page, 'csr');

    await d.locator.getByRole('button', { name: 'Render Accordion' }).click();
    await expect(d.getTriggerAt(0)).toBeVisible();

    await d.openCollapsible('click', 0);
    await d.getTriggerAt(0).click();

    await expect(d.getContentAt(0)).toBeHidden();
  });
});

test.describe('Dynamic', () => {
  test.describe('GIVEN an Accordion with three items', () => {
    test(`WHEN the first item is opened
          AND an item is added to the front and opened
          THEN the second item should be closed
          AND the new first item should be open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'dynamic');

      await d.getTriggerAt(0).click();
      await d.locator.getByRole('button', { name: 'Add Item' }).click();
      await expect(d.getTriggerAt(0)).toHaveText('New Item');
      await d.getTriggerAt(0).click();

      await expect(d.getContentAt(0)).toBeVisible();
      await expect(d.getContentAt(1)).toBeHidden();
    });

    test(`WHEN two items are added
          AND the end key is pressed
          THEN the 5th item should be focused`, async ({ page }) => {
      const { driver: d } = await setup(page, 'dynamic');

      await d.getTriggerAt(0).click();
      await d.locator.getByRole('button', { name: 'Add Item' }).click();
      await d.locator.getByRole('button', { name: 'Add Item' }).click();

      await expect(d.getTriggerAt(3)).toBeVisible();
      await expect(d.getTriggerAt(4)).toBeVisible();

      await d.getTriggerAt(0).focus();
      await d.getTriggerAt(0).press('End');

      await expect(d.getTriggerAt(4)).toBeFocused();
    });
  });
});
