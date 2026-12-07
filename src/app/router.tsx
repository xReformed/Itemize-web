import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { DashboardPage } from '@/pages/DashboardPage'
import { ExpensesPage } from '@/pages/ExpensesPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ReceiptsPage } from '@/pages/ReceiptsPage'
import { ScanPage } from '@/pages/ScanPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'receipts', element: <ReceiptsPage /> },
      { path: 'scan', element: <ScanPage /> },
      { path: 'expenses', element: <ExpensesPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
