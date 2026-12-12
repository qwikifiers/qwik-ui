import { type Locator, type Page } from '@playwright/test';
export type DriverLocator = Locator | Page;

export function createTestDriver<T extends DriverLocator>(rootLocator: T) {
  const getSeparators = () => {
    return rootLocator.getByRole('separator');
  };

  const getSeparator = (testId: string) => {
    return rootLocator.getByTestId(testId);
  };

  return {
    ...rootLocator,
    getSeparators,
    getSeparator,
  };
}
