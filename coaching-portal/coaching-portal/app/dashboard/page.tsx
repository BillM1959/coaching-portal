import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = createServerComponentClient({ cookies })
  const { data: { session } } = await supabase.auth.getSession()
  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', session!.user.id).single()

  const isAdmin = profile?.role === 'admin'

  // Fetch counts
  const clientQuery = supabase.from('clients').select('id', { count: 'exact', head: true })
  if (!isAdmin) clientQuery.eq('coach_id', session!.user.id)
  const { count: clientCount } = await clientQuery

  const { count: taskCount } = await supabase
    .from('tasks').select('id', { count: 'exact', head: true })
    .eq(isAdmin ? 'id' : 'coach_id', isAdmin ? 'id' : session!.user.id)
    .eq('status', 'pending')

  const { count: goalCount } = await supabase
    .from('goals').select('id', { count: 'exact', head: true })
    .eq(isAdmin ? 'id' : 'coach_id', isAdmin ? 'id' : session!.user.id)
    .eq('status', 'active')

  const stats = [
    { label: isAdmin ? 'Total Clients' : 'My Clients', value: clientCount ?? 0, color: 'bg-brand-50 text-brand-700', icon: '👥' },
    { label: 'Open Tasks', value: taskCount ?? 0, color: 'bg-yellow-50 text-yellow-700', icon: '✅' },
    { label: 'Active Goals', value: goalCount ?? 0, color: 'bg-blue-50 text-blue-700', icon: '🎯' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="font-display text-3xl font-bold text-stone-900">
          Good to see you, {profile?.full_name?.split(' ')[0]} 👋
        </h2>
        <p className="text-stone-500 mt-1">Here's a snapshot of your coaching activity.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {stats.map(s => (
          <div key={s.label} className={`card p-6 flex items-center gap-4`}>
            <div className={`text-3xl`}>{s.icon}</div>
            <div>
              <p className="text-3xl font-bold text-stone-900">{s.value}</p>
              <p className="text-sm text-stone-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/clients" className="card p-6 hover:border-brand-300 transition-colors group">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">👥</span>
            <h3 className="font-semibold text-stone-900 group-hover:text-brand-700 transition-colors">
              {isAdmin ? 'All Clients' : 'My Clients'}
            </h3>
          </div>
          <p className="text-sm text-stone-500">View client profiles, add notes, tasks, and goals.</p>
        </Link>

        {isAdmin && (
          <Link href="/admin" className="card p-6 hover:border-brand-300 transition-colors group">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">⚙️</span>
              <h3 className="font-semibold text-stone-900 group-hover:text-brand-700 transition-colors">
                Admin Panel
              </h3>
            </div>
            <p className="text-sm text-stone-500">Manage coaches, assign clients, and oversee the portal.</p>
          </Link>
        )}
      </div>
    </div>
  )
}
