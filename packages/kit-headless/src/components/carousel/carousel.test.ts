import { test, type Page, expect } from '@playwright/test';
import { createTestDriver } from './driver';
import { AxeBuilder } from '@axe-core/playwright';
import { centerOf } from '../../utils/test-utils';

async function setup(page: Page, exampleName: string) {
  await page.goto(`headless/carousel/${exampleName}`);

  const driver = createTestDriver(page);

  return {
    driver,
  };
}

test.describe.configure({ mode: 'default' });

test.describe('Mouse Behavior', () => {
  test.describe('GIVEN a carousel', () => {
    test(`WHEN clicking on the next button
          THEN it should move to the next slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getNextButton().click();
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    });

    test(`WHEN clicking on the previous button
          THEN it should move to the previous slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      // initial setup
      await d.getNextButton().click();
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

      // testing clicking the "previous" button
      await d.getPrevButton().click();
      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
    });

    test(`WHEN clicking the next button
          THEN the next slide should snap to the left side of the scroller`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await d.getNextButton().click();
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

      const viewportBox = await d.getViewportBoundingBox();
      await expect
        .poll(async () => (await d.getSlideBoundingBoxAt(1)).x)
        .toBeCloseTo(viewportBox.x, 0);
    });
  });

  test(`GIVEN a carousel with its slides aligned to the center
        WHEN clicking the next button twice
        THEN the third slide should be in the middle of the carousel`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'center');

    await d.getNextButton().click();
    await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    await d.getNextButton().click();
    await expect(d.getSlideAt(2)).toHaveAttribute('data-active');

    const viewportCenter = await centerOf(d.getViewport());
    await expect
      .poll(async () => (await centerOf(d.getSlideAt(2))).x)
      .toBeCloseTo(viewportCenter.x, 0);
  });

  test(`GIVEN a carousel with a pagination control
        WHEN clicking on the pagination bullets
        THEN it should move to the corresponding slide`, async ({ page }) => {
    const { driver: d } = await setup(page, 'pagination');

    await d.getPaginationBullet(6).click();
    await expect(d.getSlideAt(6)).toHaveAttribute('data-active');
    await expect(d.getSlideAt(2)).not.toHaveAttribute('data-active');

    await d.getPaginationBullet(1).click();
    await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    await expect(d.getSlideAt(6)).not.toHaveAttribute('data-active');
  });

  test.describe('GIVEN a carousel with dragging enabled', () => {
    test(`WHEN using a pointer device and dragging to the left
          THEN it should move to the next slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      // Ensure the first slide is active
      const firstSlide = d.getSlideAt(0);
      await expect(firstSlide).toHaveAttribute('data-active');

      // grab first slide dimensions
      const boundingBox = await d.getSlideBoundingBoxAt(0);

      const startX = boundingBox.x + boundingBox.width * 0.8; // near right edge
      const endX = boundingBox.x + boundingBox.width * 0.2; // near left edge
      const y = boundingBox.y + boundingBox.height / 2; // swipe height

      // perform the drag action
      await firstSlide.hover({ position: { x: 5, y: 5 } });
      await page.mouse.move(startX, y);
      await page.mouse.down();
      await page.mouse.move(endX, y, { steps: 10 });
      await page.mouse.up();

      // second slide should be active
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    });

    test(`WHEN using a pointer device and dragging to the right
          THEN it should move to the previous slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      // initial setup
      await d.getNextButton().click();
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

      const boundingBox = await d.getSlideBoundingBoxAt(1);

      const endX = boundingBox.x + boundingBox.width * 0.9; // End closer to the right edge
      const y = 5;

      // dragging
      const slide = d.getSlideAt(1);
      await slide.hover({ position: { x: 5, y: 5 } });
      await page.mouse.down();
      await page.mouse.move(endX, y, { steps: 5 });
      await page.mouse.up();

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
    });

    test(`WHEN dragging the carousel
          THEN it should affect the slide position`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      const initialSlideBox = await d.getSlideBoundingBoxAt(0);
      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');

      const startX = initialSlideBox.x + initialSlideBox.width * 0.8;
      const endX = initialSlideBox.x + initialSlideBox.width * 0.2;
      const y = initialSlideBox.y + initialSlideBox.height / 2;

      await d.getSlideAt(0).hover({ position: { x: 5, y: 5 } });
      await page.mouse.move(startX, y);
      await page.mouse.down();
      await page.mouse.move(endX, y, { steps: 10 });
      await page.mouse.up();

      const finalSlideBox = await d.getSlideBoundingBoxAt(0);
      expect(Math.abs(finalSlideBox.x - initialSlideBox.x)).toBeGreaterThan(1);
    });

    test(`WHEN dragging to the left
          THEN the next slide should snap to the left side of the scroller`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      const initialSlideBox = await d.getSlideBoundingBoxAt(0);
      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');

      const startX = initialSlideBox.x + initialSlideBox.width * 0.8;
      const endX = initialSlideBox.x + initialSlideBox.width * 0.2;
      const y = initialSlideBox.y + initialSlideBox.height / 2;

      await d.getSlideAt(0).hover({ position: { x: 5, y: 5 } });
      await page.mouse.move(startX, y);
      await page.mouse.down();
      await page.mouse.move(endX, y, { steps: 10 });
      await page.mouse.up();

      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

      const viewportBox = await d.getViewportBoundingBox();
      await expect
        .poll(async () => (await d.getSlideBoundingBoxAt(1)).x)
        .toBeCloseTo(viewportBox.x, 0);
    });
  });

  test(`GIVEN a carousel with dragging disabled
        WHEN attempting to drag the carousel
        THEN it should not affect the slide position`, async ({ page }) => {
    const { driver: d } = await setup(page, 'non-draggable');

    const initialSlideBox = await d.getSlideBoundingBoxAt(0);
    await expect(d.getSlideAt(0)).toHaveAttribute('data-active');

    const startX = initialSlideBox.x + initialSlideBox.width * 0.8;
    const endX = initialSlideBox.x + initialSlideBox.width * 0.2;
    const y = initialSlideBox.y + initialSlideBox.height / 2;

    await d.getSlideAt(0).hover({ position: { x: 5, y: 5 } });
    await page.mouse.move(startX, y);
    await page.mouse.down();
    await page.mouse.move(endX, y, { steps: 10 });
    await page.mouse.up();

    const finalSlideBox = await d.getSlideBoundingBoxAt(0);
    expect(finalSlideBox.x).toBeCloseTo(initialSlideBox.x, 0);
    await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
  });

  test(`GIVEN a carousel with a mouse sensitivity of 2.5
        WHEN dragging 350px to the left
        THEN it should move to the next slide`, async ({ page }) => {
    const { driver: d } = await setup(page, 'sensitivity');

    const slideBox = await d.getSlideBoundingBoxAt(0);
    const startX = slideBox.x + slideBox.width * 0.8;
    const y = slideBox.y + slideBox.height / 2;

    await d.getSlideAt(0).hover({ position: { x: 5, y: 5 } });
    await page.mouse.move(startX, y);
    await page.mouse.down();
    await page.mouse.move(startX - 350, y, { steps: 10 });
    await page.mouse.up();

    await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
  });

  test(`GIVEN a vertical carousel
        WHEN dragging 120px up from the first slide
        THEN it should move to the next slide`, async ({ page }) => {
    test.fail();
    const { driver: d } = await setup(page, 'vertical-direction');

    const slideBox = await d.getSlideBoundingBoxAt(0);
    const x = slideBox.x + slideBox.width / 2;
    const startY = slideBox.y + slideBox.height / 2;

    await d.getSlideAt(0).hover({ position: { x: 5, y: 5 } });
    await page.mouse.move(x, startY);
    await page.mouse.down();
    await page.mouse.move(x, startY - 120, { steps: 10 });
    await page.mouse.up();

    await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
  });

  test(`GIVEN a vertical carousel with mousewheel enabled
        WHEN scrolling down once with the mouse wheel
        THEN it should move to the next slide`, async ({ page }) => {
    const { driver: d } = await setup(page, 'mousewheel');

    await d.getSlideAt(0).hover();
    await page.mouse.wheel(0, 100);

    await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
  });
});

test.describe('Keyboard Behavior', () => {
  test.describe('GIVEN a carousel', () => {
    test(`WHEN the enter key is pressed on the focused next button
          THEN it should move to the next slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');

      await d.getNextButton().focus();
      await d.getNextButton().press('Enter');

      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

      await d.getNextButton().focus();
      await d.getNextButton().press('Enter');

      await expect(d.getSlideAt(2)).toHaveAttribute('data-active');
    });

    test(`WHEN the enter key is pressed on the focused previous button
          THEN it should move to the previous slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');

      await expect(d.getPrevButton()).toBeDisabled();
      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');

      await d.getPaginationBullet(6).click();
      await expect(d.getSlideAt(6)).toHaveAttribute('data-active');

      await d.getPrevButton().press('Enter');
      await expect(d.getSlideAt(5)).toHaveAttribute('data-active');
    });
  });

  test.describe('GIVEN a carousel with a pagination control', () => {
    test(`WHEN the first bullet is focused and the right arrow key is pressed
          THEN focus should move to the next bullet`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');

      // Focus the first pagination bullet
      const firstBullet = await d.getPaginationBullet(0);
      await d.getPaginationBullet(0).focus();

      await expect(firstBullet).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('ArrowRight');

      await expect(d.getPaginationBullet(1)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getPaginationBullet(1)).toBeFocused();
    });

    test(`WHEN the 2nd bullet is focused and the left arrow key is pressed
          THEN focus should move to the previous bullet`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');
      const secondBullet = d.getPaginationBullet(1);
      await secondBullet.focus();

      await expect(secondBullet).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('ArrowLeft');

      await expect(d.getPaginationBullet(0)).toHaveAttribute('aria-selected', 'true');
      await expect(d.getPaginationBullet(0)).toBeFocused();
    });

    test(`WHEN the first bullet is focused and the right arrow key is pressed
          THEN it should move to the 2nd slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');

      // Focus on the first pagination bullet
      const firstBullet = d.getPaginationBullet(0);
      await firstBullet.focus();

      await page.keyboard.press('ArrowRight');
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    });

    test(`WHEN the 2nd bullet is focused and the left arrow key is pressed
          THEN it should move to the 1st slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');

      // initial
      const secondBullet = d.getPaginationBullet(1);
      await secondBullet.focus();
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

      await page.keyboard.press('ArrowLeft');
      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
    });

    test(`WHEN the 1st bullet is focused and the END key is pressed
          THEN it should move to the last slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');

      await d.getPaginationBullet(0).focus();

      await page.keyboard.press('End');
      const totalSlides = await d.getTotalSlides();
      await expect(d.getSlideAt(totalSlides - 1)).toHaveAttribute('data-active');
    });

    test(`WHEN the last bullet is focused and the HOME key is pressed
          THEN it should move to the first slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');
      const totalSlides = await d.getTotalSlides();
      const lastBullet = d.getPaginationBullet(totalSlides - 1);
      await lastBullet.focus();
      await expect(lastBullet).toHaveAttribute('aria-selected', 'true');

      await page.keyboard.press('Home');
      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
    });

    test(`WHEN the third slide is current and the Tab key is pressed from the next button
          THEN focus should move to the third bullet`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');

      await d.getNextButton().press('Enter');
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
      await d.getNextButton().press('Enter');
      await expect(d.getPaginationBullet(2)).toHaveAttribute('aria-selected', 'true');

      await page.keyboard.press('Tab');

      await expect(d.getPaginationBullet(2)).toBeFocused();
    });
  });
});

test.describe('Mobile / Touch Behavior', () => {
  test.use({ viewport: { width: 414, height: 896 }, isMobile: true, hasTouch: true });

  test.describe('GIVEN a carousel with dragging enabled', () => {
    test(`WHEN swiping to the left
          THEN it should move to the next slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      const boundingBox = await d.getSlideBoundingBoxAt(0);
      const startX = boundingBox.x + boundingBox.width * 0.8;
      const endX = boundingBox.x + boundingBox.width * 0.2;
      const y = boundingBox.y + boundingBox.height / 2;
      const cdp = await page.context().newCDPSession(page);

      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: startX, y }],
      });
      await expect(d.getScroller()).toHaveAttribute('style', /transition: none/);

      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: startX - 30, y }],
      });
      await expect(d.getScroller()).toHaveAttribute('style', /translate3d\(-/);

      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: (startX + endX) / 2, y }],
      });
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: endX, y }],
      });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });

      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    });

    // test(`GIVEN a carousel with dragging enabled
    //       WHEN swiping to the right
    //       THEN it should move to the previous slide`, async ({ page }) => {
    //   const { driver: d } = await setup(page, 'hero');

    //   // initial setup
    //   await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
    //   await d.getNextButton().tap();
    //   await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

    //   const boundingBox = await d.getSlideBoundingBoxAt(0);

    //   const startX = boundingBox.x + boundingBox.width * 0.2; // near left edge
    //   const endX = boundingBox.x + boundingBox.width * 0.8; // near right edge
    //   const y = boundingBox.y + boundingBox.height / 2; // swipe height

    //   await page.touchscreen.tap(startX, y);
    //   await page.mouse.move(startX, y, { steps: 10 });
    //   await page.mouse.move(endX, y, { steps: 10 });
    //   await page.touchscreen.tap(endX, y);

    //   await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
    //   await expect(d.getPrevButton()).toBeDisabled();
    // });

    test(`WHEN tapping on the next button
          THEN it should move to the next slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await d.getNextButton().tap();
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    });

    test(`WHEN tapping on the previous button
          THEN it should move to the previous slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await d.getNextButton().tap();
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

      await d.getPrevButton().tap();
      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
    });
  });

  test(`GIVEN a carousel with a pagination control
        WHEN tapping on the pagination bullets
        THEN it should move to the corresponding slide`, async ({ page }) => {
    const { driver: d } = await setup(page, 'pagination');

    await expect(d.getSlideAt(0)).toHaveAttribute('data-active');

    await d.getPaginationBullet(3).tap();
    await expect(d.getSlideAt(3)).toHaveAttribute('data-active');
    await expect(d.getSlideAt(0)).not.toHaveAttribute('data-active');
  });

  // test(`GIVEN a mobile carousel
  //       WHEN swiping to the next slide
  //       THEN the next slide should snap to the left side of the scroller`, async ({
  //   page,
  // }) => {
  //   const { driver: d } = await setup(page, 'hero');

  //   await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
  //   const boundingBox = await d.getSlideBoundingBoxAt(0);

  //   const startX = boundingBox.x + boundingBox.width * 0.8;
  //   const endX = boundingBox.x + boundingBox.width * 0.2;
  //   const y = boundingBox.y + boundingBox.height / 2;

  //   await page.touchscreen.tap(startX, y);
  //   await page.mouse.move(startX, y, { steps: 10 });
  //   await page.mouse.move(endX, y, { steps: 10 });
  //   await page.touchscreen.tap(endX, y);

  //   await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

  //   const scrollerBox = await d.getScrollerBoundingBox();
  //   const secondSlideBox = await d.getSlideBoundingBoxAt(1);

  //   expect(Math.abs(secondSlideBox.x - scrollerBox.x)).toBeLessThan(1); // Allow 1px tolerance
  // });

  // test(`GIVEN a mobile vertical carousel
  //       WHEN swiping to the next slide
  //       Then the next slide should snap to the top side of the scroller`, async ({
  //   page,
  // }) => {
  //   const { driver: d } = await setup(page, 'vertical-direction');

  //   await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
  //   const boundingBox = await d.getSlideBoundingBoxAt(0);
  //   const cdpSession = await page.context().newCDPSession(page);

  //   const startY = boundingBox.y + boundingBox.height * 0.8;
  //   const endY = boundingBox.y;
  //   const x = boundingBox.x + boundingBox.width / 2;

  //   // touch events
  //   await page.touchscreen.tap(x, startY);

  //   await cdpSession.send('Input.dispatchTouchEvent', {
  //     type: 'touchStart',
  //     touchPoints: [{ x, y: startY }],
  //   });
  //   await cdpSession.send('Input.dispatchTouchEvent', {
  //     type: 'touchMove',
  //     touchPoints: [{ x, y: endY }],
  //   });
  //   await cdpSession.send('Input.dispatchTouchEvent', {
  //     type: 'touchEnd',
  //     touchPoints: [{ x, y: startY }],
  //   });

  //   await page.touchscreen.tap(x, endY);
  //   await page.touchscreen.tap(x, startY); // tap the slide to make it visible
  //   await expect(d.getSlideAt(1)).toBeVisible();

  //   await cdpSession.detach();
  //   const scrollerBox = await d.getScrollerBoundingBox();
  //   const secondSlideBox = await d.getSlideBoundingBoxAt(1);

  //   expect(Math.abs(secondSlideBox.y - scrollerBox.y)).toBeLessThan(1); // Allow 1px tolerance
  // });

  // test(`GIVEN a mobile vertical carousel
  //       WHEN swiping two times to the next slide and clicking next button
  //       Then the third slide should be visible`, async ({ page }) => {
  //   const { driver: d } = await setup(page, 'vertical-direction');

  //   await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
  //   const boundingBox = await d.getSlideBoundingBoxAt(0);
  //   const cdpSession = await page.context().newCDPSession(page);

  //   const startY = boundingBox.y + boundingBox.height * 0.99;
  //   const endY = boundingBox.y;
  //   const x = boundingBox.x + boundingBox.width / 2;

  //   await cdpSession.send('Input.dispatchTouchEvent', {
  //     type: 'touchStart',
  //     touchPoints: [{ x, y: startY }],
  //   });
  //   await cdpSession.send('Input.dispatchTouchEvent', {
  //     type: 'touchMove',
  //     touchPoints: [{ x, y: endY }],
  //   });
  //   await cdpSession.send('Input.dispatchTouchEvent', {
  //     type: 'touchEnd',
  //     touchPoints: [{ x, y: startY }],
  //   });
  //   await expect(d.getSlideAt(1)).toBeVisible();

  //   await cdpSession.send('Input.dispatchTouchEvent', {
  //     type: 'touchStart',
  //     touchPoints: [{ x, y: startY }],
  //   });
  //   await cdpSession.send('Input.dispatchTouchEvent', {
  //     type: 'touchMove',
  //     touchPoints: [{ x, y: endY }],
  //   });
  //   await cdpSession.send('Input.dispatchTouchEvent', {
  //     type: 'touchEnd',
  //     touchPoints: [{ x, y: startY }],
  //   });

  //   await cdpSession.detach();

  //   await expect(d.getSlideAt(2)).toBeVisible();

  //   await d.getNextButton().tap();

  //   expect(d.getSlideAt(3)).toHaveAttribute('data-active');
  // });

  // test(`GIVEN a mobile carousel
  //   WHEN tapping the next button
  //   THEN the next slide should snap to the left side of the scroller`, async ({
  //   page,
  // }) => {
  //   const { driver: d } = await setup(page, 'hero');

  //   await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
  //   await d.getNextButton().tap();
  //   await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

  //   const scrollerBox = await d.getScrollerBoundingBox();
  //   const secondSlideBox = await d.getSlideBoundingBoxAt(1);
  //   await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
  //   const slideWidth = secondSlideBox.width;

  //   const actualDifference = Math.abs(secondSlideBox.x - scrollerBox.x);

  //   // within range (e.g., ±20 pixels)
  //   expect(Math.abs(actualDifference - slideWidth)).toBeLessThanOrEqual(20);
  // });
});

test.describe('Accessibility', () => {
  test.describe('GIVEN a carousel', () => {
    test(`WHEN it is rendered
          THEN it should have no axe violations`, async ({ page }) => {
      await setup(page, 'hero');

      const initialResults = await new AxeBuilder({ page })
        .include('[data-qui-carousel]')
        .analyze();

      expect(initialResults.violations).toEqual([]);
    });

    test(`WHEN it is rendered
          THEN it should have an accessible name`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      // remove this (there so that TS doesn't complain)
      d;

      await expect(d.getRoot()).toBeVisible();
      await expect(d.getRoot()).toHaveAttribute('aria-label', 'content slideshow');
    });

    test(`WHEN it is rendered
          THEN the carousel container should have the role of group`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getRoot()).toBeVisible();
      await expect(d.getRoot()).toHaveRole('group');
    });

    test(`WHEN it is rendered
          THEN the slide should have the accessible as its index out of the total slides`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getRoot()).toBeVisible();

      await expect(d.getSlideAt(1)).toHaveAccessibleName('2 of 7');
      await expect(d.getSlideAt(2)).toHaveAccessibleName('3 of 7');
    });

    test(`WHEN a slide is not the current slide
          THEN it should be inert`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');
      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(1)).toHaveAttribute('inert');

      await d.getNextButton().click();

      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(0)).toHaveAttribute('inert');
    });

    test(`WHEN the autoplay trigger is clicked
          THEN its accessible name should change from "start automatic slide show" to "stop automatic slide show"`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'player');

      await expect(d.getPlayer()).toHaveAccessibleName('start automatic slide show');

      await d.getPlayer().click();

      await expect(d.getPlayer()).toHaveAccessibleName('stop automatic slide show');
    });

    test(`WHEN the autoplay trigger is clicked
          THEN aria-live should change from polite to off`, async ({ page }) => {
      const { driver: d } = await setup(page, 'player');

      await expect(d.getRoot()).toHaveAttribute('aria-live', 'polite');

      await d.getPlayer().click();

      await expect(d.getRoot()).toHaveAttribute('aria-live', 'off');
    });
  });

  test(`GIVEN a carousel with a title
        WHEN it is rendered
        THEN the title should be the accessible name`, async ({ page }) => {
    const { driver: d } = await setup(page, 'title');

    await expect(d.getRoot()).toBeVisible();
    await expect(d.getRoot()).toHaveAccessibleName('Favorite Colors');
  });

  test.describe('GIVEN a carousel with a pagination control', () => {
    test(`WHEN it is rendered
          THEN the parent of the slide tabs should have the role of tablist`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'pagination');

      await expect(d.getSlideTabsParent().getByRole('tab')).toHaveCount(7);
    });

    test(`WHEN it is rendered
          THEN each bullet should have the role of tab`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');

      const bulletCount = await d.getTotalSlides();

      // Verify each bullet has the role of 'tab'
      for (let i = 0; i < bulletCount; i++) {
        const bullet = await d.getPaginationBullet(i);
        await expect(bullet).toHaveRole('tab');
      }
    });

    test(`WHEN it is rendered
          THEN the first slide should have the role of tabpanel`, async ({ page }) => {
      const { driver: d } = await setup(page, 'pagination');

      await expect(d.getSlideAt(0)).toHaveRole('tabpanel');
    });
  });

  test.describe('GIVEN a carousel stepper', () => {
    test(`WHEN it is rendered
          THEN the current slide's step should have aria-current="step"`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'stepper');
      await expect(d.getStepAt(0)).toHaveAttribute('aria-current', 'step');
    });

    test(`WHEN it is rendered
          THEN the stepper parent should have role="navigation"`, async ({ page }) => {
      const { driver: d } = await setup(page, 'stepper');
      await expect(d.getStepperParent().getByRole('button')).toHaveCount(3);
      await expect(d.getStepperParent()).toBeVisible();
    });
  });
});

test.describe('Looping', () => {
  test.describe('GIVEN a carousel with loop disabled', () => {
    test(`WHEN navigating via keyboard to the last slide
          THEN the previous button should be focused after 2 seconds`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'hero');

      const totalSlides = await d.getTotalSlides();

      for (let i = 0; i < totalSlides - 1; i++) {
        await d.getNextButton().press('Enter');
      }

      await expect(d.getSlideAt(totalSlides - 1)).toHaveAttribute('data-active');

      // if focus doesn't change in 2 seconds in next impl, then it focuses prev
      await page.waitForTimeout(2000);
      await expect(d.getPrevButton()).toBeFocused();
    });

    test(`WHEN navigating via keyboard to the first slide
          THEN the next button should be focused after 2 seconds`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await d.getNextButton().press('Enter');
      await d.getPrevButton().press('Enter');

      await page.waitForTimeout(2000);
      await expect(d.getNextButton()).toBeFocused();
    });

    test(`WHEN on the last slide
          THEN the next button should be disabled`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      const totalSlides = await d.getTotalSlides();

      for (let i = 0; i < totalSlides - 1; i++) {
        await d.getNextButton().click();
      }

      await expect(d.getNextButton()).toBeDisabled();
    });

    test(`WHEN on the first slide
          THEN the previous button should be disabled`, async ({ page }) => {
      const { driver: d } = await setup(page, 'hero');

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await expect(d.getPrevButton()).toHaveAttribute('disabled'); //
    });
  });

  test.describe('GIVEN a carousel with loop enabled', () => {
    test(`WHEN on the last slide and the next button is clicked
          THEN it should move to the first slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'rewind');

      const totalSlides = await d.getTotalSlides();
      for (let i = 0; i < totalSlides - 1; i++) {
        await d.getNextButton().click();
      }

      const lastSlide = d.getSlideAt(totalSlides - 1);

      await expect(lastSlide).toHaveAttribute('data-active');

      await expect(d.getNextButton()).toBeVisible();
      await expect(d.getNextButton()).toBeEnabled();
      await d.getNextButton().click();

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
    });

    test(`WHEN on the first slide and the previous button is clicked
          THEN it should move to the last slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'rewind');
      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await d.getPrevButton().click();

      const totalSlides = await d.getTotalSlides();
      await expect(d.getSlideAt(totalSlides - 1)).toHaveAttribute('data-active');
    });
  });
});

test.describe('Multiple slides', () => {
  test.describe('GIVEN a carousel with multiple slides per view set to 3', () => {
    test(`WHEN the carousel is rendered
          THEN 3 slides should be visible at a time`, async ({ page }) => {
      const { driver: d } = await setup(page, 'multiple-slides');
      await expect(d.getRoot()).toBeVisible();
      await expect(d.getSlideAt(0)).toBeInViewport();
      await expect(d.getSlideAt(1)).toBeInViewport();
      await expect(d.getSlideAt(2)).toBeInViewport();
      await expect(d.getSlideAt(3)).not.toBeInViewport();
    });

    test(`WHEN the carousel is rendered
          THEN the first 3 slides should be interactive`, async ({ page }) => {
      const { driver: d } = await setup(page, 'multiple-slides');
      await expect(d.getRoot()).toBeVisible();
      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(2)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(3)).not.toHaveAttribute('data-active');
    });

    test(`WHEN the carousel is rendered
          THEN slide 4 should not be interactive`, async ({ page }) => {
      const { driver: d } = await setup(page, 'multiple-slides');
      await expect(d.getRoot()).toBeVisible();
      await expect(d.getSlideAt(0)).not.toHaveAttribute('inert');
      await expect(d.getSlideAt(3)).toHaveAttribute('inert');
    });

    test(`WHEN the next button is clicked
          THEN the slides 2, 3, 4 should be interactive`, async ({ page }) => {
      const { driver: d } = await setup(page, 'multiple-slides');
      await expect(d.getRoot()).toBeVisible();
      await d.getNextButton().click();
      await expect(d.getSlideAt(0)).not.toHaveAttribute('data-active');
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(2)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(3)).toHaveAttribute('data-active');
    });

    test(`WHEN the next button is clicked until the last slide is in view
          THEN the next button should be disabled`, async ({ page }) => {
      const { driver: d } = await setup(page, 'multiple-slides');

      for (let clicks = 1; clicks <= 4; clicks++) {
        await d.getNextButton().click();
        await expect(d.getSlideAt(clicks + 2)).toHaveAttribute('data-active');
      }

      await expect(d.getNextButton()).toBeDisabled();
    });
  });

  test(`GIVEN a carousel that shows 2 slides and moves 2 at a time
        WHEN clicking the next button and then the previous button
        THEN it should show slides 3 and 4, then slides 1 and 2 again`, async ({
    page,
  }) => {
    const { driver: d } = await setup(page, 'move');

    await d.getNextButton().click();
    await expect(d.getSlideAt(2)).toHaveAttribute('data-active');
    await expect(d.getSlideAt(3)).toHaveAttribute('data-active');
    await expect(d.getSlideAt(1)).not.toHaveAttribute('data-active');

    await d.getPrevButton().click();
    await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
    await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    await expect(d.getSlideAt(2)).not.toHaveAttribute('data-active');
  });
});

test.describe('Without scroller', () => {
  test(`GIVEN a carousel without a scroller
        WHEN clicking the next button
        THEN it should hide the first slide and show the second`, async ({ page }) => {
    const { driver: d } = await setup(page, 'without-scroller');

    await expect(d.getSlideAt(0)).toBeVisible();
    await expect(d.getSlideAt(1)).toBeHidden();

    await d.getNextButton().click();

    await expect(d.getSlideAt(1)).toBeVisible();
    await expect(d.getSlideAt(0)).toBeHidden();
  });
});

test.describe('CSR', () => {
  test.describe('GIVEN a button that conditionally renders a carousel', () => {
    test(`WHEN the button is clicked
          THEN the carousel should be visible`, async ({ page }) => {
      const { driver: d } = await setup(page, 'csr');
      await expect(d.getRoot()).not.toBeVisible();
      await expect(d.getNextButton()).not.toBeVisible();
      await expect(d.getPrevButton()).not.toBeVisible();
      await expect(d.getSlideAt(0)).not.toBeVisible();

      await page.getByRole('button').click();

      await expect(d.getRoot()).toBeVisible();
      await expect(d.getNextButton()).toBeVisible();
      await expect(d.getPrevButton()).toBeVisible();
      await expect(d.getSlideAt(0)).toBeVisible();
    });

    test(`WHEN the button is clicked
          THEN the carousel should be interactive`, async ({ page }) => {
      const { driver: d } = await setup(page, 'csr');
      await expect(d.getRoot()).not.toBeVisible();

      await page.getByRole('button').click();

      await d.getNextButton().click();
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    });

    test(`WHEN the button is clicked and the carousel is dragged to the left
          THEN it should move to the next slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'csr');

      await page.getByRole('button').click();

      await expect(d.getNextButton()).toBeVisible();
      await expect(d.getSlideAt(1)).toBeVisible();

      // Ensure the first slide is active
      const firstSlide = d.getSlideAt(0);
      await expect(firstSlide).toHaveAttribute('data-active');

      // grab first slide dimensions
      const boundingBox = await d.getSlideBoundingBoxAt(0);

      const startX = boundingBox.x + boundingBox.width * 0.8; // near right edge
      const endX = boundingBox.x + boundingBox.width * 0.2; // near left edge
      const y = boundingBox.y + boundingBox.height / 2; // swipe height

      // perform the drag action
      await firstSlide.hover({ position: { x: 5, y: 5 } });
      await page.mouse.move(startX, y);
      await page.mouse.down();
      await page.mouse.move(endX, y, { steps: 10 });
      await page.mouse.up();

      // second slide should be active
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    });
  });
});

test.describe('Autoplay', () => {
  test.describe('GIVEN a carousel', () => {
    test(`WHEN the autoplay trigger is clicked
          THEN it should automatically move to the next slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'player');

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await d.getPlayer().click();

      await page.waitForTimeout(3500);
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

      await page.waitForTimeout(3500);
      await expect(d.getSlideAt(2)).toHaveAttribute('data-active');
    });

    test(`WHEN the autoplay trigger is clicked twice
          THEN it should stay on the first slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'player');

      await d.getPlayer().click();
      await expect(d.getPlayer()).toHaveAccessibleName('stop automatic slide show');
      await d.getPlayer().click();
      await expect(d.getPlayer()).toHaveAccessibleName('start automatic slide show');

      await page.waitForTimeout(4000);

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(1)).not.toHaveAttribute('data-active');
    });

    test(`WHEN autoplay runs and a button inside the current slide gets focus
          THEN bind:autoplay should become false`, async ({ page }) => {
      const { driver: d } = await setup(page, 'player');

      await d.getNextButton().click();
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
      await d.getPlayer().click();
      await expect(page.getByText('isPlaying: true')).toBeVisible();

      await page.getByRole('button', { name: 'I stop autoplay on focus!' }).focus();

      await expect(page.getByText('isPlaying: false')).toBeVisible();
    });
  });

  test.describe('GIVEN a carousel that has autoplay enabled when visible', () => {
    test(`WHEN the component is visible
          THEN it should automatically move to the next slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-player-visible');

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await expect(d.getRoot()).toBeVisible();

      await page.waitForTimeout(3500);
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');

      await page.waitForTimeout(3500);
      await expect(d.getSlideAt(2)).toHaveAttribute('data-active');
    });

    test(`WHEN the component is visible and the user prefers reduced motion
          THEN it should stay on the first slide`, async ({ page }) => {
      test.fail();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const { driver: d } = await setup(page, 'test-player-visible');

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');

      await page.waitForTimeout(5000);

      await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(1)).not.toHaveAttribute('data-active');
    });
  });
});

test.describe('State', () => {
  test(`GIVEN a carousel that has a start Index
        WHEN the component is rendered
        THEN that start index should be active
        AND visible`, async ({ page }) => {
    const { driver: d } = await setup(page, 'initial');

    await expect(d.getSlideAt(4)).toHaveAttribute('data-active');
    await expect(d.getSlideAt(4)).toBeInViewport();
  });

  test.describe('GIVEN a carousel that can be reactively changed', () => {
    test(`WHEN the index is changed to 4
          THEN it should scroll to the fifth slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'reactive');

      await expect(d.getSlideAt(2)).toHaveAttribute('data-active');

      await page.locator('button', { hasText: 'Change to index 4' }).click();

      await expect(d.getSlideAt(4)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(4)).toBeInViewport();
    });

    test(`WHEN the index is changed to 4, to a new slide, and back
          THEN it should update back to the fifth slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'reactive');

      await expect(d.getSlideAt(2)).toHaveAttribute('data-active');

      await page.locator('button', { hasText: 'Change to index 4' }).click();

      await expect(d.getSlideAt(4)).toHaveAttribute('data-active');
      await expect(d.getSlideAt(4)).toBeInViewport();

      await d.getNextButton().click();
      await expect(d.getSlideAt(5)).toHaveAttribute('data-active');

      await page.locator('button', { hasText: 'Change to index 4' }).click();

      await expect(d.getSlideAt(4)).toHaveAttribute('data-active');
    });

    test(`WHEN the next button is clicked
          THEN bind:selectedIndex should change from 2 to 3`, async ({ page }) => {
      const { driver: d } = await setup(page, 'reactive');

      await expect(page.getByRole('button', { name: 'Selected Index: 2' })).toBeVisible();

      await d.getNextButton().click();

      await expect(page.getByRole('button', { name: 'Selected Index: 3' })).toBeVisible();
    });
  });

  test(`GIVEN a carousel with a progress bar
        WHEN the next button is clicked
        THEN it should affect the progress bar`, async ({ page }) => {
    const { driver: d } = await setup(page, 'progress');
    const progressBar = page.getByRole('progressbar');
    await expect(progressBar).toBeVisible();
    await expect(progressBar).toHaveAttribute('aria-valuetext', '0%');

    await d.getNextButton().click();

    await expect(progressBar).toHaveAttribute('aria-valuetext', '17%');
  });
});

test.describe('Stepper', () => {
  test.describe('GIVEN a carousel stepper', () => {
    test(`WHEN it is rendered
          THEN the first step should be the current one`, async ({ page }) => {
      const { driver: d } = await setup(page, 'stepper');
      await expect(d.getStepAt(0)).toHaveAttribute('data-current');
      await expect(d.getStepAt(1)).not.toHaveAttribute('data-current');
    });

    test(`WHEN clicking on the second step
          THEN the second step should be the current one`, async ({ page }) => {
      const { driver: d } = await setup(page, 'stepper');
      await expect(d.getStepAt(0)).toHaveAttribute('data-current');

      await d.getStepAt(1).click();
      await expect(d.getStepAt(1)).toHaveAttribute('data-current');
    });

    test(`WHEN clicking on the second step
          THEN it should move to the second slide`, async ({ page }) => {
      const { driver: d } = await setup(page, 'stepper');
      await expect(d.getStepAt(0)).toHaveAttribute('data-current');

      await d.getStepAt(1).click();
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
    });
  });

  test(`GIVEN a carousel stepper that isn't interactive
    WHEN the as prop is a div
    THEN it should be a div and not be interactive`, async ({ page }) => {
    const { driver: d } = await setup(page, 'stepper-presentational');

    await expect(d.getStepAt(1)).toHaveJSProperty('tagName', 'DIV');
    await expect(d.getStepAt(1)).toHaveJSProperty('tabIndex', -1);

    await d.getStepAt(1).click();
    await page.waitForTimeout(1000);

    await expect(d.getStepAt(0)).toHaveAttribute('data-current');
    await expect(d.getSlideAt(0)).toHaveAttribute('data-active');
  });
});

test.describe('Callbacks', () => {
  test.describe('GIVEN a carousel whose controls have their own onClick$', () => {
    test(`WHEN the next button is clicked
          THEN it should move to the second slide and call its onClick$ once`, async ({
      page,
    }) => {
      const { driver: d } = await setup(page, 'test-callbacks');

      await d.getNextButton().click();

      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
      await expect(page.getByTestId('calls')).toHaveText('onClick$ calls: ["next"]');
    });

    test(`WHEN the second step is clicked
          THEN it should move to the second slide and call its onClick$ once`, async ({
      page,
    }) => {
      test.fail();
      const { driver: d } = await setup(page, 'test-callbacks');

      await d.getStepAt(1).click();

      await expect(page.getByTestId('calls')).toHaveText('onClick$ calls: ["step 2"]');
      await expect(d.getSlideAt(1)).toHaveAttribute('data-active');
      await expect(d.getStepAt(1)).toHaveAttribute('aria-current', 'step');
    });

    test(`WHEN the autoplay trigger is clicked
          THEN it should start autoplay and call its onClick$ once`, async ({ page }) => {
      const { driver: d } = await setup(page, 'test-callbacks');

      await d.getPlayer().click();

      await expect(page.getByTestId('calls')).toHaveText('onClick$ calls: ["player"]');
      await expect(page.getByText('isPlaying: true')).toBeVisible();
    });
  });
});
