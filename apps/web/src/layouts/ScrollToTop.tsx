import { useEffect } from 'react';
import { useLocation } from 'react-router';

/** A client-side route change should start at the top, like a page load. */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
