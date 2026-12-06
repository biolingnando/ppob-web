import { cookies } from 'next/headers'
import AdminDashboard from '../../components/admin-dashboard'
import AdminLogin from '../../components/admin-login'
import { ADMIN_COOKIE, isAdminTokenValid } from '../../lib/admin-session'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Admin — PPOBKu',
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_COOKIE)?.value

  if (!isAdminTokenValid(token)) return <AdminLogin />
  return <AdminDashboard />
}
