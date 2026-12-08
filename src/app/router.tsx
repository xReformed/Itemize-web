import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { RequireAuth } from '@/features/auth'
import { DashboardPage } from '@/pages/DashboardPage'
import { ExpensesPage } from '@/pages/ExpensesPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ReceiptDetailPage } from '@/pages/ReceiptDetailPage'
import { ReceiptsPage } from '@/pages/ReceiptsPage'
import { RouteErrorPage } from '@/pages/RouteErrorPage'
import { ScanPage } from '@/pages/ScanPage'
import { SettingsPage } from '@/pages/SettingsPage'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage />, errorElement: <RouteErrorPage /> },
  {
    // Everything below needs a signed-in user.
    element: <RequireAuth />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: '/',
        element: <AppShell />,
        children: [
          {
            // A page that crashes shows the error inside the app, so the sidebar still works.
            errorElement: <RouteErrorPage />,
            children: [
              { index: true, element: <DashboardPage /> },
              { path: 'receipts', element: <ReceiptsPage /> },
              { path: 'receipts/:receiptId', element: <ReceiptDetailPage /> },
              { path: 'scan', element: <ScanPage /> },
              { path: 'expenses', element: <ExpensesPage /> },
              { path: 'settings', element: <SettingsPage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
])
