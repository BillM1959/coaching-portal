import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import Link from 'next/link'
import type { Client } from '@/lib/types'

export default async function ClientsPage() {
  const supabase = createServerComponentClient({ cookies })
  const { data: { session } } = await supabase.auth.getSession()
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', session!.user.id).single()

  const isAdmin = profile?.role === 'admin'

  const query = supabase
    .from('clients')
    .select('*, coach:profiles!clients_coach_id_fkey(full_name, email)')
    .order('full_name')

  if (!isAdmin) query.eq('coach_id', session!.user.id)

  const { data: clients } = await query

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="font-display text-3xl font-bold text-stone-900">
            {isAdmin ? 'All Clients' : 'My Clients'}
          </h2>
          <p className="text-stone-500 mt-1">{clients?.length ?? 0} client{clients?.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <Link href="/admin" className="btn-primary">
            + Add Client
          </Link>
        )}
      </div>

      {clients && clients.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((client: Client & { coach: any }) => (
            <Link
              key={client.id}
              href={`/clients/${client.id}`}
              className="card p-6 hover:border-brand-300 transition-colors group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm flex-shrink-0">
                  {client.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-stone-900 group-hover:text-brand-700 transition-colors truncate">
                    {client.full_name}
                  </p>
                  <p className="text-xs text-stone-400 truncate">{client.email}</p>
                </div>
              </div>
              {isAdmin && client.coach && (
                <p className="text-xs text-stone-400">Coach: {client.coach.full_name}</p>
              )}
            </Link>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center text-stone-400">
          <p className="text-4xl mb-3">👥</p>
          <p className="font-medium text-stone-600">No clients yet</p>
          <p className="text-sm mt-1">
            {isAdmin ? 'Add clients from the Admin Panel.' : 'Your admin will assign clients to you.'}
          </p>
        </div>
      )}
    </div>
  )
}
