import { expect, test, type Page } from '@playwright/test';
import { createTestDriver } from './label.driver';

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/label/${exampleName}`);
  const driver = createTestDriver(page);

  return { driver };
}

const onTheFirstWord = { position: { x: 10, y: 10 } };

test.describe('Critical functionality', () => {
  test(`GIVEN a label
        WHEN a label is rendered
        THEN it should be visible
  `, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await expect(d.getLabel()).toBeVisible();
  });
});

test.describe('Mouse Behavior', () => {
  test.describe('GIVEN a label and an input', () => {
    test(`WHEN the label is clicked
          THEN the input should be focused
    `, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getLabel().click();
      await expect(d.getInput()).toBeFocused();
    });

    test(`WHEN the label is double clicked
          THEN the label text should not be selected
    `, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getLabel().dblclick();
      const selection = await page.evaluate(() => window.getSelection()?.toString());
      expect(selection).toBeFalsy();
    });

    test(`WHEN the label text is double clicked
          THEN the input should keep focus
    `, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getLabel().dblclick(onTheFirstWord);

      await expect(d.getInput()).toBeFocused();
    });
  });

  test.describe('GIVEN a label that wraps an input', () => {
    test(`WHEN the label text is clicked
          THEN the input should be focused
    `, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-nested');

      await page.getByText('Nickname').click();

      await expect(d.getInput()).toBeFocused();
    });

    test(`WHEN a word in the input is double clicked
          THEN the word should be selected
    `, async ({ page }) => {
      test.fail();
      const { driver: d } = await setup(page, 'test-nested');
      await d.getInput().fill('Lovelace');

      await d.getInput().dblclick(onTheFirstWord);

      await expect
        .poll(() =>
          d
            .getInput()
            .evaluate((input: HTMLInputElement) =>
              input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0),
            ),
        )
        .toBe('Lovelace');
    });
  });
});

test.describe('A11y', () => {
  test(`GIVEN a label and an input
        WHEN the label's for attribute points to the input
        THEN the input's accessible name should be the label text
  `, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    await expect(d.getInput()).toHaveAccessibleName('First name');
  });

  test(`GIVEN a label that wraps an input
        WHEN the label is rendered
        THEN the input's accessible name should be the label text
  `, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-nested');

    await expect(d.getInput()).toHaveAccessibleName('Nickname');
  });
});

test.describe('Handlers', () => {
  test(`GIVEN a label with an onMouseDown$ prop
        WHEN the label is clicked
        THEN onMouseDown$ should be called once
  `, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-on-mouse-down');

    await d.getLabel().click();

    await expect(page.getByTestId('mouse-down-count')).toHaveText(
      'onMouseDown$ count: 1',
    );
  });
});
