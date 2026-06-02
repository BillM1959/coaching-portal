import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import AdminPanel from './AdminPanel'

export default async function AdminPage() {
  const supabase = createServerComponentClient({ cookies })

  const [{ data: coaches }, { data: clients }] = await Promise.all([
    supabase.from('profiles').select('*').eq('role', 'coach').order('full_name'),
    supabase.from('clients').select('*, coach:profiles!clients_coach_id_fkey(full_name)').order('full_name'),
  ])

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="font-display text-3xl font-bold text-stone-900">Admin Panel</h2>
        <p className="text-stone-500 mt-1">Manage coaches and clients.</p>
      </div>
      <AdminPanel coaches={coaches ?? []} clients={clients ?? []} />
    </div>
  )
}
