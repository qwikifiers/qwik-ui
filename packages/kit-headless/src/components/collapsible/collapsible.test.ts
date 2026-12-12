import { expect, test, type Page } from '@playwright/test';
import { createTestDriver } from './collapsible.driver';

async function setup(page: Page, exampleName: string) {
  await page.goto(`headless/collapsible/${exampleName}`);

  const driver = createTestDriver(page);

  return {
    driver,
  };
}

test.describe('Mouse Behavior', () => {
  test(`GIVEN a collapsible
        WHEN clicking on the trigger
        THEN the content should be visible
        AND aria-expanded is true`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.getTrigger().click();

    await expect(d.getContent()).toBeVisible();
    await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
  });

  test(`GIVEN an open collapsible
        WHEN clicking on the trigger
        THEN the content should be hidden
        AND aria-expanded is false`, async ({ page }) => {
    const { driver: d } = await setup(page, 'open');
    await d.getTrigger().click();

    await expect(d.getContent()).toBeHidden();
    await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('Keyboard Behavior', () => {
  test.describe('GIVEN a hero collapsible', () => {
    test(`WHEN pressing the space key
          THEN the content should be visible
          AND aria-expanded is true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().press('Space');

      await expect(d.getContent()).toBeVisible();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
    });

    test(`WHEN pressing the enter key
          THEN the content should be visible
          AND aria-expanded is true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().press('Enter');

      await expect(d.getContent()).toBeVisible();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
    });
  });

  test.describe('GIVEN an open hero collapsible', () => {
    test(`WHEN pressing the space key
          THEN the content should be hidden
          AND aria-expanded is false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'open');
      await d.getTrigger().press('Space');

      await expect(d.getContent()).toBeHidden();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });

    test(`WHEN pressing the enter key
          THEN the content should be hidden
          AND aria-expanded is false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'open');
      await d.getTrigger().press('Enter');

      await expect(d.getContent()).toBeHidden();
      await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    });
  });
});

test.describe('Aria', () => {
  test(`GIVEN a collapsible with aria-controls
        WHEN a collapsible is rendered
        THEN the trigger's aria-controls should equal the content's id`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');
    await d.openCollapsible('Enter');

    const contentId = await d.getContent().getAttribute('id');

    await expect(d.getTrigger()).toHaveAttribute('aria-controls', `${contentId}`);
  });

  test(`GIVEN a collapsible
        WHEN it is rendered
        THEN the root isn't a live region: it has no aria-live`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await expect(d.getRoot()).not.toHaveAttribute('aria-live');
  });

  test(`GIVEN a collapsible with aria-live="polite" on its root
        WHEN it is rendered
        THEN the root keeps aria-live="polite"`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-live');

    await expect(d.getRoot()).toHaveAttribute('aria-live', 'polite');
  });
});

test.describe('Data attributes', () => {
  test.describe('GIVEN a collapsible', () => {
    test(`WHEN clicking on the trigger
          THEN the root, trigger and content should have data-open
          AND none of them should have data-closed`, async ({ page }) => {
      test.fail();
      const { driver: d } = await setup(page, 'hero');

      await d.getTrigger().click();
      await expect(d.getContent()).toBeVisible();

      await expect(d.getRoot()).toHaveAttribute('data-open');
      await expect(d.getTrigger()).toHaveAttribute('data-open');
      await expect(d.getContent()).toHaveAttribute('data-open');
      await expect(d.getRoot()).not.toHaveAttribute('data-closed');
      await expect(d.getTrigger()).not.toHaveAttribute('data-closed');
      await expect(d.getContent()).not.toHaveAttribute('data-closed');
    });

    test(`WHEN clicking on the trigger twice
          THEN the root, trigger and content should have data-closed
          AND none of them should have data-open`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await d.getTrigger().click();
      await expect(d.getContent()).toBeVisible();

      await d.getTrigger().click();
      await expect(d.getContent()).toBeHidden();

      await expect(d.getRoot()).toHaveAttribute('data-closed');
      await expect(d.getTrigger()).toHaveAttribute('data-closed');
      await expect(d.getContent()).toHaveAttribute('data-closed');
      await expect(d.getRoot()).not.toHaveAttribute('data-open');
      await expect(d.getTrigger()).not.toHaveAttribute('data-open');
      await expect(d.getContent()).not.toHaveAttribute('data-open');
    });
  });
});

test.describe('Reactive values', () => {
  test.describe('GIVEN a collapsible with a bind:open prop', () => {
    test(`WHEN the signal value changes to true
          THEN the content should be visible`, async ({ page }) => {
      const { driver: d } = await setup(page, 'programmatic');

      // our example uses bind:checked on the checkbox with our same signal.

      await d.locator.getByRole('checkbox').check();
      await expect(d.getContent()).toBeVisible();
    });

    test(`WHEN the signal value changes to false
          THEN the content should be hidden`, async ({ page }) => {
      const { driver: d } = await setup(page, 'programmatic');
      await d.locator.getByRole('checkbox').check();
      await expect(d.getContent()).toBeVisible();

      await d.locator.getByRole('checkbox').uncheck();
      await expect(d.getContent()).toBeHidden();
    });

    test(`WHEN clicking on the trigger twice
          THEN the signal value should change to true, then to false`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'bind-open');

      await d.getTrigger().click();
      await expect(page.getByText('is open:')).toHaveText('is open: true');

      await d.getTrigger().click();
      await expect(page.getByText('is open:')).toHaveText('is open: false');
    });
  });
});

test.describe('Handlers', () => {
  test.describe('GIVEN a collapsible with an onChange$ prop', () => {
    test(`WHEN the content is opened
          THEN the handler should be called`, async ({ page }) => {
      const { driver: d } = await setup(page, 'open-change');

      const countText = d.locator.getByRole('paragraph');
      await expect(countText).toHaveText('count: 0');
      await d.openCollapsible('click');

      await expect(countText).toHaveText('count: 1');
    });

    test(`WHEN the content is closed
          THEN the handler should be called`, async ({ page }) => {
      const { driver: d } = await setup(page, 'open-change');

      const countText = d.locator.getByRole('paragraph');
      await d.openCollapsible('click');
      await expect(countText).toHaveText('count: 1');
      await d.getTrigger().click();

      await expect(countText).toHaveText('count: 2');
    });

    test(`WHEN the content is opened and then closed
          THEN the handler should get the new open state: true, then false`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-callbacks');

      await d.getTrigger().click();
      await expect(page.getByTestId('changes')).toHaveText('onChange$: [true]');

      await d.getTrigger().click();
      await expect(page.getByTestId('changes')).toHaveText('onChange$: [true,false]');
    });
  });

  test(`GIVEN a collapsible with the deprecated onOpenChange$ prop
        WHEN the content is opened
        THEN the handler should still be called with true`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-callbacks');

    await d.getTrigger().click();

    await expect(page.getByTestId('open-changes')).toHaveText('onOpenChange$: [true]');
  });

  test(`GIVEN a trigger with an onClick$ prop
        WHEN clicking on the trigger
        THEN the content should be visible
        AND its onClick$ should be called once`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-callbacks');

    await d.getTrigger().click();

    await expect(d.getContent()).toBeVisible();
    await expect(page.getByTestId('trigger-clicks')).toHaveText(
      'trigger onClick$ calls: 1',
    );
  });
});

test.describe('Disabled', () => {
  test.describe('GIVEN a collapsible with a disabled prop', () => {
    test(`WHEN the trigger is clicked
          THEN the content should remain closed`, async ({ page }) => {
      const { driver: d } = await setup(page, 'disabled');

      await expect(d.getTrigger()).toBeDisabled();

      // actionability checks are only for enabled elements
      await d.getTrigger().click({ force: true });
      await expect(d.getContent()).toBeHidden();
    });

    test(`WHEN it is rendered
          THEN the root, trigger and content should have data-disabled`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'disabled');

      await expect(d.getRoot()).toHaveAttribute('data-disabled');
      await expect(d.getTrigger()).toHaveAttribute('data-disabled');
      await expect(d.getContent()).toHaveAttribute('data-disabled');
    });
  });

  test(`GIVEN a collapsible
        WHEN its disabled prop changes to true after the page loads
        THEN the trigger should be disabled`, async ({ page }) => {
    test.fail();
    const { driver: d } = await setup(page, 'test-disable');

    await page.getByRole('button', { name: 'Disable' }).click();

    await expect(d.getTrigger()).toBeDisabled();
  });
});

test.describe('Forms', () => {
  test(`GIVEN a collapsible inside a form
        WHEN clicking on the trigger
        THEN the content should be visible
        AND the form should not be submitted`, async ({ page }) => {
    test.fail();
    const { driver: d } = await setup(page, 'test-form');

    await d.getTrigger().click();

    await expect(d.getContent()).toBeVisible();
    await expect(page.getByTestId('form')).not.toHaveAttribute('data-submitted');
  });
});

test.describe('Animations', () => {
  test(`GIVEN an open collapsible with a closing animation
        WHEN clicking on the trigger
        THEN the content should stay visible until the animation ends`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-exit-animation');

    await d.getTrigger().click();
    await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'false');
    await expect(d.getContent()).toHaveAttribute('data-closed');
    await expect(d.getContent()).toBeVisible();

    await d
      .getContent()
      .evaluate((content) =>
        content.getAnimations().forEach((animation) => animation.finish()),
      );

    await expect(d.getContent()).toBeHidden();
  });

  test(`GIVEN a collapsible
        WHEN clicking on the trigger
        THEN --qwikui-collapsible-content-height should hold the content height`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');

    await d.getTrigger().click();
    await expect(d.getContent()).toBeVisible();

    expect(await d.getContentHeightVariable()).toBe(await d.getContentHeight());
  });

  test(`GIVEN a collapsible with long text
        WHEN it is opened and the window narrows so the text wraps
        THEN --qwikui-collapsible-content-height should hold the new content height`, async ({
    page,
  }) => {
    test.fail();
    const { driver: d } = await setup(page, 'test-resize');
    await d.getTrigger().click();
    await expect(d.getContent()).toBeVisible();
    const wideHeight = await d.getContentHeightVariable();

    await page.setViewportSize({ width: 320, height: 720 });

    const narrowHeight = await d.getContentHeight();
    expect(narrowHeight).not.toBe(wideHeight);
    await expect.poll(d.getContentHeightVariable).toBe(narrowHeight);
  });
});

test.describe('CSR', () => {
  test(`GIVEN a collapsible
        WHEN it is client-side rendered
        THEN the collapsible trigger should be visible
  `, async ({ page }) => {
    const { driver: d } = await setup(page, 'csr');

    await d.locator.getByRole('button', { name: 'Render Collapsible' }).click();
    await expect(d.getTrigger()).toBeVisible();
  });

  test(`GIVEN a CSR collapsible
        WHEN the trigger is clicked
        THEN the collapsible should be opened
`, async ({ page }) => {
    const { driver: d } = await setup(page, 'csr');

    await d.locator.getByRole('button', { name: 'Render Collapsible' }).click();
    await expect(d.getTrigger()).toBeVisible();

    await d.getTrigger().click();
    await expect(d.getContent()).toBeVisible();
  });

  test(`GIVEN an open CSR collapsible
        WHEN the trigger is clicked
        THEN the collapsible should be closed
`, async ({ page }) => {
    const { driver: d } = await setup(page, 'csr');

    await d.locator.getByRole('button', { name: 'Render Collapsible' }).click();
    await expect(d.getTrigger()).toBeVisible();

    await d.openCollapsible('click');
    await d.getTrigger().click();

    await expect(d.getContent()).toBeHidden();
  });

  test(`GIVEN a collapsible with an onChange$ prop
        WHEN it is client-side rendered and then opened
        THEN the handler should be called once, with true`, async ({ page }) => {
    test.fail();
    const { driver: d } = await setup(page, 'test-callbacks?csr');
    await page.getByRole('button', { name: 'Render Collapsible' }).click();
    await expect(d.getTrigger()).toBeVisible();

    await d.getTrigger().click();

    await expect(d.getContent()).toBeVisible();
    await expect(page.getByTestId('changes')).toHaveText('onChange$: [true]');
  });
});

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test(`GIVEN a collapsible with the open prop
        WHEN the page loads
        THEN the content should be visible
        AND aria-expanded is true`, async ({ page }) => {
    const { driver: d } = await setup(page, 'open');

    await expect(d.getContent()).toBeVisible();
    await expect(d.getTrigger()).toHaveAttribute('aria-expanded', 'true');
  });
});
