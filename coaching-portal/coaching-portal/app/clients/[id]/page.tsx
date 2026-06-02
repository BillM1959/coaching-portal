import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import ClientTabs from './ClientTabs'

interface Props {
  params: { id: string }
}

export default async function ClientPage({ params }: Props) {
  const supabase = createServerComponentClient({ cookies })
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
  const isAdmin = profile?.role === 'admin'

  // Security: coaches can only view their own clients
  const clientQuery = supabase.from('clients').select('*, coach:profiles!clients_coach_id_fkey(full_name)').eq('id', params.id)
  if (!isAdmin) clientQuery.eq('coach_id', session.user.id)

  const { data: client } = await clientQuery.single()
  if (!client) notFound()

  const [{ data: notes }, { data: tasks }, { data: goals }] = await Promise.all([
    supabase.from('notes').select('*, coach:profiles!notes_coach_id_fkey(full_name)').eq('client_id', params.id).order('created_at', { ascending: false }),
    supabase.from('tasks').select('*').eq('client_id', params.id).order('created_at', { ascending: false }),
    supabase.from('goals').select('*').eq('client_id', params.id).order('created_at', { ascending: false }),
  ])

  return (
    <div className="p-8">
      {/* Client header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-2xl bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-2xl flex-shrink-0">
          {client.full_name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="font-display text-3xl font-bold text-stone-900">{client.full_name}</h2>
          <p className="text-stone-500 text-sm mt-0.5">
            {client.email}
            {isAdmin && client.coach && <> · Coach: {client.coach.full_name}</>}
          </p>
        </div>
      </div>

      <ClientTabs
        client={client}
        notes={notes ?? []}
        tasks={tasks ?? []}
        goals={goals ?? []}
        coachId={session.user.id}
      />
    </div>
  )
}
