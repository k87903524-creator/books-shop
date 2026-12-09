import { createBrowserRouter } from 'react-router-dom'
import Layout from '../pages/Layout'
import HomePage from '../pages/HomePage'
import BooksPage from '../pages/BooksPage'
import LoginPage from '../pages/LoginPage'
import BookDetailPage from '../pages/BookDetailPage'
import OrderPage from '../pages/OrderPage'
import CartPage from '../pages/CartPage'
import PaymentSuccessPage from '../pages/PaymentSuccessPage'
import PaymentFailPage from '../pages/PaymentFailPage'
import ProtectedRoute from '../components/ProtectedRoute'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'books/:category', element: <BooksPage /> },
      { path: 'books/:category/:bookId', element: <BookDetailPage /> },
      {
        path: 'order',
        element: (
          <ProtectedRoute>
            <OrderPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'cart',
        element: (
          <ProtectedRoute>
            <CartPage />
          </ProtectedRoute>
        ),
      },
      { path: 'payment/success', element: <PaymentSuccessPage /> },
      { path: 'payment/fail', element: <PaymentFailPage /> },
    ],
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
])

export default router
