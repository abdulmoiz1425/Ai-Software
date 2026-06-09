'use client'

import { useApp } from '@/context/AppContext'
import { AdminDashboard } from '@/components/dashboards/AdminDashboard'
import { HRDashboard } from '@/components/dashboards/HRDashboard'
import { SalesDashboard } from '@/components/dashboards/SalesDashboard'

export default function DashboardPage() {
  const { user } = useApp()

  if (user.role === 'hr_operator')    return <HRDashboard />
  if (user.role === 'sales_operator') return <SalesDashboard />
  return <AdminDashboard />
}
