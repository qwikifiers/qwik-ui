import { expect, test, type Page } from '@playwright/test';
import { createTestDriver } from './toggle.driver';

async function setup(page: Page, exampleName: string) {
  await page.goto(`/headless/toggle/${exampleName}`);

  const driver = createTestDriver(page);

  return {
    driver,
  };
}

test.describe('Mouse Behavior', () => {
  test(`GIVEN a toggle
    WHEN the toggle is clicked
    THEN aria-pressed should be true`, async ({ page }) => {
    const { driver: d } = await setup(page, 'hero');

    //Given
    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');

    //when
    await d.getToggleButton().click();

    //Then
    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
  });

  test(`GIVEN a pressed toggle (with initial 'pressed')
    WHEN the toggle is clicked
    THEN aria-pressed should be false`, async ({ page }) => {
    const { driver: d } = await setup(page, 'initialPressed');

    //Given
    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');

    //When
    await d.getToggleButton().click();

    //Then
    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');
  });

  test(`GIVEN a toggle with an onClick$ that never ends
        WHEN the toggle is clicked
        THEN aria-pressed should be true while its onClick$ still runs`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-pending-click');

    await d.getToggleButton().click();

    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
  });

  test(`GIVEN a toggle with bind:pressed and an onClick$
        WHEN the toggle is clicked
        THEN onClick$ should run once, with bind:pressed already true`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'test-on-click');

    await d.getToggleButton().click();

    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('on-click')).toHaveText(
      'onClick$ saw bind:pressed: [true]',
    );
  });
});

test.describe('Keyboard Behavior a11y', () => {
  test.describe('GIVEN a toggle', () => {
    test(`WHEN the toggle is 'Enter' pressed
          THEN aria-pressed should be true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      //Given
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');

      //when
      await d.pressButtonWithEnter();

      //Then
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
    });

    test(`WHEN the toggle is 'Space' pressed
          THEN aria-pressed should be true`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      //Given
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');

      //when
      await d.pressButtonWithSpace();

      //Then
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
    });
  });

  test.describe(`GIVEN a pressed toggle (with initial 'pressed')`, () => {
    test(`WHEN the toggle is 'Enter' pressed
          THEN aria-pressed should be false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'initialPressed');

      //Given
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');

      //When
      await d.pressButtonWithEnter();

      //Then
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');
    });

    test(`WHEN the toggle is 'Space' pressed
          THEN aria-pressed should be false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'initialPressed');

      //Given
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');

      //When
      await d.pressButtonWithSpace();

      //Then
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');
    });
  });
});

test.describe('Props', () => {
  test.describe('GIVEN a toggle whose parent controls its pressed prop', () => {
    test(`WHEN the toggle is clicked
          THEN onPressedChange$ should run once, with the new state: true`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-pressed-parent');

      await d.getToggleButton().click();

      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByTestId('changes')).toHaveText('onPressedChange$: [true]');
    });

    test(`WHEN the parent turns it on
          THEN it should be pressed
          AND one click should turn it off`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-pressed-parent');
      await page.getByRole('button', { name: 'Turn on' }).click();
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');

      await d.getToggleButton().click();

      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');
    });

    test(`WHEN the parent turns it on
          AND the toggle is clicked
          THEN onPressedChange$ should run for each change, with true, then false`, async ({
      page,
    }) => {
      test.fail();
      const { driver: d } = await setup(page, 'test-pressed-parent');
      await page.getByRole('button', { name: 'Turn on' }).click();
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');

      await d.getToggleButton().click();

      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');
      await expect(page.getByTestId('changes')).toHaveText(
        'onPressedChange$: [true,false]',
      );
    });
  });

  test(`GIVEN a pressed toggle (with 'pressed')
        WHEN the toggle is clicked
        THEN onPressedChange$ should get the new state
        AND the text should read "Press me"`, async ({ page }) => {
    const { driver: d } = await setup(page, 'pressed');
    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Unpress me')).toBeVisible();

    await d.getToggleButton().click();

    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByText('Press me', { exact: true })).toBeVisible();
  });

  test.describe(`GIVEN a pressed toggle (with 'bind-pressed')`, () => {
    test(`WHEN the toggle is clicked
          THEN aria-pressed should be false
          AND the span element that store the value of the bounded Signal
          should be updated
          `, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-bind-pressed');

      //Given
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');

      //When
      await d.getToggleButton().click();

      //Then
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');
      const spanElement = await d.getRoot().locator('[test-data-bounded-span]');
      await expect(spanElement).toContainText('You unpressed me');
    });

    test(`WHEN the toggle is clicked
          AND the external button is clicked
          THEN aria-pressed should be true
          AND the span element that store the value of the bounded Signal
          should be updated
          `, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-bind-pressed');

      //Given
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');

      //When
      await d.getToggleButton().click();
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'false');

      const button = await d.getRoot().locator('[test-data-bounded-button]');
      await button.click();

      //Then
      await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
      const spanElement = await d.getRoot().locator('[test-data-bounded-span]');
      await expect(spanElement).toContainText('You pressed me');
    });
  });
});

test.describe('Disabled', () => {
  test(`GIVEN a disabled toggle
        WHEN it is rendered
        THEN it should have the disabled attribute, aria-disabled true and data-disabled`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'disabled');

    await expect(d.getToggleButton()).toBeDisabled();
    await expect(d.getToggleButton()).toHaveAttribute('aria-disabled', 'true');
    await expect(d.getToggleButton()).toHaveAttribute('data-disabled');
  });

  test.describe('GIVEN a disabled "Bold" toggle and an enabled "Italic" toggle', () => {
    test(`WHEN "Bold" is clicked before "Italic"
          THEN "Bold" should stay unpressed`, async ({ page }) => {
      await setup(page, 'test-disabled-and-enabled');
      const bold = page.getByRole('button', { name: 'Bold' });
      const italic = page.getByRole('button', { name: 'Italic' });

      await bold.click({ force: true });
      await italic.click();
      await expect(italic).toHaveAttribute('aria-pressed', 'true');

      await expect(bold).toHaveAttribute('aria-pressed', 'false');
    });

    test(`WHEN Tab is pressed
          THEN focus should skip "Bold" and land on "Italic"`, async ({ page }) => {
      await setup(page, 'test-disabled-and-enabled');

      await page.keyboard.press('Tab');

      await expect(page.getByRole('button', { name: 'Italic' })).toBeFocused();
    });
  });

  test(`GIVEN a pressed and disabled toggle
        WHEN it is rendered
        THEN aria-pressed should be true`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-pressed-disabled');

    await expect(d.getToggleButton()).toBeDisabled();
    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
    await expect(d.getToggleButton()).toHaveAttribute('data-disabled');
  });

  test(`GIVEN a toggle disabled by its parent
        WHEN the parent enables it
        AND the toggle is clicked
        THEN aria-pressed should be true`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-disabled-parent');
    await expect(d.getToggleButton()).toBeDisabled();

    await page.getByRole('button', { name: 'Enable' }).click();
    await expect(d.getToggleButton()).toBeEnabled();
    await expect(d.getToggleButton()).not.toHaveAttribute('data-disabled');
    await d.getToggleButton().click();

    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('Forms', () => {
  test(`GIVEN a toggle inside a form
        WHEN the toggle is clicked
        THEN aria-pressed should be true
        AND the form should not be submitted`, async ({ page }) => {
    const { driver: d } = await setup(page, 'test-form');

    await d.getToggleButton().click();

    await expect(d.getToggleButton()).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('form')).not.toHaveAttribute('data-submitted');
  });
});
