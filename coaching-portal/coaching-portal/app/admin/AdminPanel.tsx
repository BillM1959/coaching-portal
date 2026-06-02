'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import type { Profile, Client } from '@/lib/types'

interface Props {
  coaches: Profile[]
  clients: (Client & { coach: any })[]
}

export default function AdminPanel({ coaches, clients }: Props) {
  const supabase = createClient()
  const router = useRouter()

  // Add client form
  const [clientName, setClientName] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [clientCoach, setClientCoach] = useState(coaches[0]?.id ?? '')
  const [savingClient, setSavingClient] = useState(false)
  const [clientError, setClientError] = useState('')

  async function addClient() {
    if (!clientName.trim() || !clientEmail.trim() || !clientCoach) return
    setSavingClient(true)
    setClientError('')
    const { error } = await supabase.from('clients').insert({
      full_name: clientName.trim(),
      email: clientEmail.trim(),
      coach_id: clientCoach
    })
    if (error) setClientError(error.message)
    else { setClientName(''); setClientEmail(''); router.refresh() }
    setSavingClient(false)
  }

  async function deleteClient(id: string) {
    if (!confirm('Delete this client and all their data?')) return
    await supabase.from('clients').delete().eq('id', id)
    router.refresh()
  }

  async function reassignCoach(clientId: string, coachId: string) {
    await supabase.from('clients').update({ coach_id: coachId }).eq('id', clientId)
    router.refresh()
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Add Client */}
      <div className="card p-6">
        <h3 className="font-semibold text-stone-900 mb-4">Add New Client</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Full Name</label>
            <input className="input" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Jane Smith" />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Email</label>
            <input type="email" className="input" value={clientEmail} onChange={e => setClientEmail(e.target.value)} placeholder="jane@example.com" />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Assign Coach</label>
            <select className="input" value={clientCoach} onChange={e => setClientCoach(e.target.value)}>
              {coaches.map(c => (
                <option key={c.id} value={c.id}>{c.full_name}</option>
              ))}
            </select>
          </div>
          {clientError && (
            <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">{clientError}</p>
          )}
          <button
            onClick={addClient}
            disabled={savingClient || !clientName.trim() || !clientEmail.trim()}
            className="btn-primary w-full"
          >
            {savingClient ? 'Adding…' : 'Add Client'}
          </button>
        </div>
      </div>

      {/* Coaches list */}
      <div className="card p-6">
        <h3 className="font-semibold text-stone-900 mb-4">Coaches ({coaches.length})</h3>
        {coaches.length === 0 ? (
          <p className="text-sm text-stone-400">No coaches yet. Invite coaches from your Supabase dashboard under Authentication → Users, then set their role to "coach" in the profiles table.</p>
        ) : (
          <div className="space-y-3">
            {coaches.map(c => {
              const myClients = clients.filter(cl => cl.coach_id === c.id)
              return (
                <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border border-stone-100">
                  <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm flex-shrink-0">
                    {c.full_name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-800 truncate">{c.full_name}</p>
                    <p className="text-xs text-stone-400">{myClients.length} client{myClients.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* All Clients */}
      <div className="card p-6 lg:col-span-2">
        <h3 className="font-semibold text-stone-900 mb-4">All Clients ({clients.length})</h3>
        {clients.length === 0 ? (
          <p className="text-sm text-stone-400">No clients yet. Add one above.</p>
        ) : (
          <div className="divide-y divide-stone-100">
            {clients.map(c => (
              <div key={c.id} className="flex items-center gap-4 py-3">
                <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 font-bold text-sm flex-shrink-0">
                  {c.full_name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/clients/${c.id}`} className="text-sm font-medium text-stone-800 hover:text-brand-700 transition-colors">
                    {c.full_name}
                  </Link>
                  <p className="text-xs text-stone-400 truncate">{c.email}</p>
                </div>
                <select
                  value={c.coach_id}
                  onChange={e => reassignCoach(c.id, e.target.value)}
                  className="text-xs border border-stone-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {coaches.map(coach => (
                    <option key={coach.id} value={coach.id}>{coach.full_name}</option>
                  ))}
                </select>
                <button
                  onClick={() => deleteClient(c.id)}
                  className="text-stone-300 hover:text-red-400 transition-colors flex-shrink-0"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
