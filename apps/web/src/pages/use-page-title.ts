import { useEffect } from 'react';

const SITE = 'Kandang Pring';

/** Each route sets the tab title, so history and screen readers can tell pages apart. */
export function usePageTitle(page?: string) {
  useEffect(() => {
    document.title = page
      ? `${page} | ${SITE}`
      : `${SITE} | Ayam & telur KUB dari Boyolali`;
  }, [page]);
}
