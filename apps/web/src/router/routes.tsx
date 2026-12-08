import { createBrowserRouter } from 'react-router';
import { MainLayout } from '../layouts/MainLayout';
import { CartPage } from '../pages/CartPage';
import { CatalogPage } from '../pages/CatalogPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ErrorPage } from '../pages/ErrorPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { OrderStatusPage } from '../pages/OrderStatusPage';

/** Indonesian paths, matching the Snap finish URL the API builds (/pesanan/:code). */
export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'produk', element: <CatalogPage /> },
      { path: 'keranjang', element: <CartPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'pesanan/:code', element: <OrderStatusPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
