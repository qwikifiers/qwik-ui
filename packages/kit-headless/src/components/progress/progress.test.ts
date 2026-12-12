import { expect, test, type Page } from '@playwright/test';
import { createTestDriver } from './progress.driver';

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/progress/${exampleName}`);

  const driver = createTestDriver(page.getByRole('progressbar'));
  const { getRoot, getProgressState, getProgressValue, getProgressIndicator } = driver;

  return { driver, getRoot, getProgressState, getProgressValue, getProgressIndicator };
}

test.describe('Critical functionality', () => {
  test.describe('GIVEN a progress', () => {
    test(`WHEN the progress is rendered
          THEN it should have root and indicator`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getRoot()).toBeVisible();
      await expect(d.getProgressIndicator()).toBeVisible();
    });

    test(`WHEN the value is 30
          THEN the indicator should slide to translateX(-70%) to fill 30% of the bar`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getProgressIndicator()).toHaveAttribute(
        'style',
        /translateX\(-70%\)/,
      );
    });

    test(`WHEN progress is not completed
          THEN it should have progress state loading`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getProgressIndicator()).toBeVisible();
      expect(await d.getProgressState()).toBe('loading');
      expect(await d.getProgressValue()).toBe('30');
    });

    test(`WHEN progress is null
          THEN it should have progress state indeterminate`, async ({ page }) => {
      const { driver: d } = await setup(page, 'indeterminate');

      await expect(d.getProgressIndicator()).toBeVisible();
      expect(await d.getProgressState()).toBe('indeterminate');
    });

    test(`WHEN progress is 100%
          THEN it should have progress state complete`, async ({ page }) => {
      const { driver: d } = await setup(page, 'complete');

      await expect(d.getProgressIndicator()).toBeVisible();
      expect(await d.getProgressState()).toBe('complete');
    });
  });
});

test.describe('State', () => {
  test.describe('GIVEN a progress', () => {
    test(`WHEN the value is 30
          THEN it should be 30% complete`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getRoot()).toBeVisible();
      await expect(d.getRoot()).toHaveAttribute('aria-valuetext', '30%');
    });

    test(`WHEN the value is 20 and the max is 25
          THEN it should be 80% complete`, async ({ page }) => {
      const { driver: d } = await setup(page, 'max');

      await expect(d.getRoot()).toBeVisible();
      await expect(d.getRoot()).toHaveAttribute('aria-valuetext', '80%');
    });
  });

  test(`GIVEN a progress with the value of 5000
        WHEN the min is 2000 and the max is 10000
        THEN it should be 38% complete`, async ({ page }) => {
    const { driver: d } = await setup(page, 'min');

    await expect(d.getRoot()).toBeVisible();
    await expect(d.getRoot()).toHaveAttribute('aria-valuetext', '38%');
  });

  test.describe('GIVEN a progress with the value of 30', () => {
    test(`WHEN the value is reactively changed to 70
          THEN it should be 70% complete`, async ({ page }) => {
      const { driver: d } = await setup(page, 'reactive');

      await expect(d.getRoot()).toHaveAttribute('aria-valuetext', '30%');

      await page.locator('button').click();

      await expect(d.getRoot()).toBeVisible();
      await expect(d.getRoot()).toHaveAttribute('aria-valuetext', '70%');
    });

    test(`WHEN the bind:value signal is set to 70
          THEN the indicator should slide to translateX(-30%)`, async ({ page }) => {
      const { driver: d } = await setup(page, 'reactive');

      await page.getByRole('button', { name: 'Change progress' }).click();

      await expect(d.getProgressIndicator()).toHaveAttribute(
        'style',
        /translateX\(-30%\)/,
      );
    });

    test(`WHEN the bind:value signal reaches the max of 100
          THEN the root and the indicator should have progress state complete`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-bind-value');

      await page.getByRole('button', { name: 'Set to 100' }).click();

      await expect(d.getRoot()).toHaveAttribute('data-progress', 'complete');
      await expect(d.getProgressIndicator()).toHaveAttribute('data-progress', 'complete');
    });

    test(`WHEN the bind:value signal is set to null
          THEN the root and the indicator should have progress state indeterminate
          AND aria-valuenow should go away`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-bind-value');
      await expect(d.getRoot()).toHaveAttribute('aria-valuenow', '30');

      await page.getByRole('button', { name: 'Set to null' }).click();

      await expect(d.getRoot()).toHaveAttribute('data-progress', 'indeterminate');
      await expect(d.getProgressIndicator()).toHaveAttribute(
        'data-progress',
        'indeterminate',
      );
      await expect(d.getRoot()).not.toHaveAttribute('aria-valuenow');
    });

    test(`WHEN the value prop changes to 70
          THEN it should be 70% complete
          AND the indicator should slide to translateX(-30%)`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-changing-props');

      await page.getByRole('button', { name: 'Set the value to 70' }).click();

      await expect(d.getRoot()).toHaveAttribute('aria-valuetext', '70%');
      await expect(d.getProgressIndicator()).toHaveAttribute(
        'style',
        /translateX\(-30%\)/,
      );
    });

    test(`WHEN the max prop changes from 100 to 120
          THEN aria-valuemax should be 120
          AND it should be 25% complete
          AND the indicator should slide to translateX(-75%)`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-changing-props');

      await page.getByRole('button', { name: 'Set the max to 120' }).click();

      await expect(d.getRoot()).toHaveAttribute('aria-valuemax', '120');
      await expect(d.getRoot()).toHaveAttribute('aria-valuetext', '25%');
      await expect(d.getProgressIndicator()).toHaveAttribute(
        'style',
        /translateX\(-75%\)/,
      );
    });
  });
});

test.describe('A11y', () => {
  test.describe('GIVEN a progress', () => {
    test(`WHEN the progress is rendered
          THEN it should have aria-valuemin attribute`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await expect(d.getRoot()).toHaveAttribute('aria-valuemin', '0');
    });

    test(`WHEN the progress is rendered
          THEN it should have aria-valuemax attribute`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await expect(d.getRoot()).toHaveAttribute('aria-valuemax', '100');
    });

    test(`WHEN the progress is rendered
          THEN it should have aria-valuenow attribute`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await expect(d.getRoot()).toHaveAttribute('aria-valuenow', '30');
    });
  });

  test.describe('GIVEN an indeterminate progress', () => {
    test(`WHEN the progress is rendered
          THEN it should have no aria-valuenow attribute`, async ({ page }) => {
      const { driver: d } = await setup(page, 'indeterminate');

      await expect(d.getRoot()).not.toHaveAttribute('aria-valuenow');
    });

    test(`WHEN the progress is rendered
          THEN it should have no aria-valuetext attribute`, async ({ page }) => {
      test.fail();
      const { driver: d } = await setup(page, 'indeterminate');

      await expect(d.getRoot()).not.toHaveAttribute('aria-valuetext');
    });
  });

  test(`GIVEN a progress with a getValueLabel prop
        WHEN the value is 3 and the max is 10
        THEN aria-valuetext should be "3 of 10 files" instead of 30%`, async ({
    page,
  }) => {
    test.fail();
    const { driver: d } = await setup(page, 'test-value-label');

    await expect(d.getRoot()).toHaveAttribute('aria-valuetext', '3 of 10 files');
  });
});

test.describe('CSR', () => {
  test(`GIVEN a progress with the value of 30
        WHEN the progress is rendered on the client
        THEN it should be 30% complete
        AND the indicator should slide to translateX(-70%)`, async ({ page }) => {
    const { driver: d } = await setup(page, 'csr');

    await page.getByRole('button', { name: 'Render the progress bar' }).click();

    await expect(d.getRoot()).toHaveAttribute('aria-valuetext', '30%');
    await expect(d.getProgressIndicator()).toHaveAttribute('style', /translateX\(-70%\)/);
  });
});

test.describe('Markup', () => {
  test(`GIVEN a progress
        WHEN the progress is rendered
        THEN the bar should show no tooltip: Progress.Indicator has no title`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');

    await expect(d.getProgressIndicator()).not.toHaveAttribute('title');
  });

  test(`GIVEN a progress without an aria-label
        WHEN the progress is rendered
        THEN the root should have no name of its own: Progress.Root has no aria-label`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'hero');

    await expect(d.getRoot()).not.toHaveAttribute('aria-label');
  });

  test(`GIVEN a progress with aria-label="Upload"
        WHEN the progress is rendered
        THEN the root should keep aria-label="Upload"`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-markup');

    await expect(d.getRoot()).toHaveAttribute('aria-label', 'Upload');
  });

  test(`GIVEN a progress with value={30}, min={0} and max={100}
        WHEN the progress is rendered
        THEN the root div shouldn't get value, max or min attributes`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-markup');

    await expect(d.getRoot()).not.toHaveAttribute('value');
    await expect(d.getRoot()).not.toHaveAttribute('max');
    await expect(d.getRoot()).not.toHaveAttribute('min');
  });
});
