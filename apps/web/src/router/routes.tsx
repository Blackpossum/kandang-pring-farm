import { WebRoute } from '@kandang-pring/shared';
import type { ComponentType } from 'react';
import { type RouteObject, createBrowserRouter } from 'react-router';
import { MainLayout } from '../layouts/MainLayout';
import { CartPage } from '../pages/CartPage';
import { CatalogPage } from '../pages/CatalogPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ErrorPage } from '../pages/ErrorPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { OrderStatusPage } from '../pages/OrderStatusPage';

/** Any path no page claims. */
const CATCH_ALL = '*';

/**
 * Every page and its path. The paths come from the shared WebRoute enum, so
 * the Snap finish URL the API builds always matches a real page.
 */
const PAGES: { path: string; Page: ComponentType }[] = [
  { path: WebRoute.Home, Page: HomePage },
  { path: WebRoute.Catalog, Page: CatalogPage },
  { path: WebRoute.Cart, Page: CartPage },
  { path: WebRoute.Checkout, Page: CheckoutPage },
  { path: WebRoute.OrderStatus, Page: OrderStatusPage },
  { path: CATCH_ALL, Page: NotFoundPage },
];

function toRoute({ path, Page }: (typeof PAGES)[number]): RouteObject {
  return { path, element: <Page /> };
}

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    children: PAGES.map(toRoute),
  },
]);
