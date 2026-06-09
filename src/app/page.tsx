import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export default async function RootPage() {
  const session = await auth()

  if (!session?.user) redirect('/login')

  const role = session.user.role
  if (role === 'hr_operator')    redirect('/hr-dashboard')
  if (role === 'sales_operator') redirect('/sales-dashboard')
  redirect('/dashboard')
}
