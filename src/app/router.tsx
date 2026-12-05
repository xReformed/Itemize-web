import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { DashboardPage } from '@/pages/DashboardPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ReceiptsPage } from '@/pages/ReceiptsPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'receipts', element: <ReceiptsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
