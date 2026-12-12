import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createTestDriver } from './separator.driver';

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/separator/${exampleName}`);

  const driver = createTestDriver(page);

  return { driver };
}

test.describe('Orientation', () => {
  test(`GIVEN a separator without an orientation prop
        WHEN it is rendered
        THEN it should default to horizontal, with data-orientation="horizontal"
        AND no aria-orientation`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-props');
    const separator = d.getSeparator('default');

    await expect(separator).toHaveAttribute('data-orientation', 'horizontal');
    await expect(separator).not.toHaveAttribute('aria-orientation');
  });

  test(`GIVEN a horizontal separator
        WHEN it is rendered
        THEN it should have data-orientation="horizontal"
        AND no aria-orientation, as horizontal is the default`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');
    const topSeparator = d.getSeparators().first();

    await expect(topSeparator).toHaveAttribute('data-orientation', 'horizontal');
    await expect(topSeparator).not.toHaveAttribute('aria-orientation');
  });

  test(`GIVEN a vertical separator
        WHEN it is rendered
        THEN it should have aria-orientation="vertical"
        AND data-orientation="vertical"`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');
    const separatorAfterIntroduction = d.getSeparators().nth(1);

    await expect(separatorAfterIntroduction).toHaveAttribute(
      'aria-orientation',
      'vertical',
    );
    await expect(separatorAfterIntroduction).toHaveAttribute(
      'data-orientation',
      'vertical',
    );
  });

  test(`GIVEN a separator with an invalid orientation
        WHEN it is added to the page
        THEN it should warn about the invalid orientation
        AND fall back to horizontal`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-props');
    const warning = page.waitForEvent(
      'console',
      (message) =>
        message.type() === 'warning' &&
        message.text().includes("Invalid prop 'orientation' of value 'diagonal'"),
    );

    await page.getByRole('button', { name: 'Add a diagonal separator' }).click();

    await warning;
    await expect(d.getSeparator('diagonal')).toHaveAttribute(
      'data-orientation',
      'horizontal',
    );
    await expect(d.getSeparator('diagonal')).not.toHaveAttribute('aria-orientation');
  });
});

test.describe('A11y', () => {
  test(`GIVEN a decorative vertical separator
        WHEN it is rendered
        THEN it should be hidden from screen readers, with role="none" and no aria-orientation
        AND keep data-orientation="vertical" for styles`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-props');
    const separator = d.getSeparator('decorative');

    await expect(separator).toHaveAttribute('role', 'none');
    await expect(separator).not.toHaveAttribute('aria-orientation');
    await expect(separator).toHaveAttribute('data-orientation', 'vertical');
  });

  test(`GIVEN a default, a vertical and a decorative separator
        WHEN an axe audit runs
        THEN it should find no violations`, async ({ page }) => {
    await setup(page, 'test-props');

    const results = await new AxeBuilder({ page })
      .include('[data-orientation]')
      .analyze();

    expect(results.violations).toEqual([]);
  });
});

test.describe('Props', () => {
  test(`GIVEN a separator with a class
        WHEN it is rendered
        THEN the class should be on the separator element`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await expect(d.getSeparators().first()).toContainClass('separator-top');
  });
});

test.describe('Reactive values', () => {
  test.describe('GIVEN a vertical separator', () => {
    test(`WHEN it is switched to horizontal
          THEN it should drop aria-orientation
          AND get it back when switched to vertical again`, async ({ page }) => {
      test.fail();
      const { driver: d } = await setup(page, 'test-reactive');
      const separator = d.getSeparator('separator');
      await expect(separator).toHaveAttribute('aria-orientation', 'vertical');

      await page.getByRole('button', { name: 'Make horizontal' }).click();

      await expect(separator).toHaveAttribute('data-orientation', 'horizontal');
      await expect(separator).not.toHaveAttribute('aria-orientation');

      await page.getByRole('button', { name: 'Make vertical' }).click();

      await expect(separator).toHaveAttribute('data-orientation', 'vertical');
      await expect(separator).toHaveAttribute('aria-orientation', 'vertical');
    });

    test(`WHEN it is made decorative
          THEN it should get role="none"
          AND drop aria-orientation`, async ({ page }) => {
      test.fail();
      const { driver: d } = await setup(page, 'test-reactive');
      const separator = d.getSeparator('separator');
      await expect(separator).toHaveAttribute('aria-orientation', 'vertical');

      await page.getByRole('button', { name: 'Make decorative' }).click();

      await expect(separator).toHaveAttribute('role', 'none');
      await expect(separator).not.toHaveAttribute('aria-orientation');
    });
  });
});
