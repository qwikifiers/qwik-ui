import { type Locator, type Page } from '@playwright/test';
export type DriverLocator = Locator | Page;

export function createTestDriver<T extends DriverLocator>(rootLocator: T) {
  const getRoot = () => {
    return rootLocator;
  };

  const getPageButton = (page: number) => {
    return getRoot()
      .getByRole('button')
      .filter({ hasText: new RegExp(`^${page}$`) });
  };

  const getItems = () => {
    return getRoot()
      .getByRole('button')
      .filter({ hasText: /^(\d+|\.\.\.)$/ });
  };

  const getEllipses = () => {
    return getRoot().getByRole('button').filter({ hasText: '...' });
  };

  const getPreviousButton = (label = 'PREV') => {
    return getRoot().getByRole('button').filter({ hasText: label });
  };

  const getNextButton = (label = 'NEXT') => {
    return getRoot().getByRole('button').filter({ hasText: label });
  };

  return {
    ...rootLocator,
    getRoot,
    getPageButton,
    getItems,
    getEllipses,
    getPreviousButton,
    getNextButton,
  };
}
