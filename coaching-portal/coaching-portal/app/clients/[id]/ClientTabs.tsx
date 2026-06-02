'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import type { Note, Task, Goal } from '@/lib/types'

interface Props {
  client: any
  notes: Note[]
  tasks: Task[]
  goals: Goal[]
  coachId: string
}

type Tab = 'notes' | 'tasks' | 'goals'

export default function ClientTabs({ client, notes, tasks, goals, coachId }: Props) {
  const [tab, setTab] = useState<Tab>('notes')
  const supabase = createClient()
  const router = useRouter()

  // ── Notes ───────────────────────────────────────
  const [noteText, setNoteText] = useState('')
  const [savingNote, setSavingNote] = useState(false)

  async function addNote() {
    if (!noteText.trim()) return
    setSavingNote(true)
    await supabase.from('notes').insert({ client_id: client.id, coach_id: coachId, content: noteText.trim() })
    setNoteText('')
    setSavingNote(false)
    router.refresh()
  }

  async function deleteNote(id: string) {
    await supabase.from('notes').delete().eq('id', id)
    router.refresh()
  }

  // ── Tasks ────────────────────────────────────────
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDue, setTaskDue] = useState('')
  const [savingTask, setSavingTask] = useState(false)

  async function addTask() {
    if (!taskTitle.trim()) return
    setSavingTask(true)
    await supabase.from('tasks').insert({
      client_id: client.id, coach_id: coachId,
      title: taskTitle.trim(),
      due_date: taskDue || null,
      status: 'pending'
    })
    setTaskTitle(''); setTaskDue('')
    setSavingTask(false)
    router.refresh()
  }

  async function updateTaskStatus(id: string, status: Task['status']) {
    await supabase.from('tasks').update({ status }).eq('id', id)
    router.refresh()
  }

  async function deleteTask(id: string) {
    await supabase.from('tasks').delete().eq('id', id)
    router.refresh()
  }

  // ── Goals ────────────────────────────────────────
  const [goalTitle, setGoalTitle] = useState('')
  const [goalDesc, setGoalDesc] = useState('')
  const [savingGoal, setSavingGoal] = useState(false)

  async function addGoal() {
    if (!goalTitle.trim()) return
    setSavingGoal(true)
    await supabase.from('goals').insert({
      client_id: client.id, coach_id: coachId,
      title: goalTitle.trim(),
      description: goalDesc.trim() || null,
      status: 'active'
    })
    setGoalTitle(''); setGoalDesc('')
    setSavingGoal(false)
    router.refresh()
  }

  async function updateGoalStatus(id: string, status: Goal['status']) {
    await supabase.from('goals').update({ status }).eq('id', id)
    router.refresh()
  }

  async function deleteGoal(id: string) {
    await supabase.from('goals').delete().eq('id', id)
    router.refresh()
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'notes', label: 'Notes', count: notes.length },
    { key: 'tasks', label: 'Tasks', count: tasks.length },
    { key: 'goals', label: 'Goals', count: goals.length },
  ]

  const taskStatusColors: Record<Task['status'], string> = {
    pending: 'badge-yellow',
    in_progress: 'badge-blue',
    completed: 'badge-green',
  }

  const goalStatusColors: Record<Goal['status'], string> = {
    active: 'badge-blue',
    achieved: 'badge-green',
    paused: 'badge-gray',
  }

  return (
    <>
      {/* Tabs */}
      <div className="flex gap-1 border-b border-stone-200 mb-6">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-stone-500 hover:text-stone-700'
            }`}
          >
            {t.label}
            <span className={`ml-2 text-xs rounded-full px-1.5 py-0.5 ${tab === t.key ? 'bg-brand-100 text-brand-700' : 'bg-stone-100 text-stone-500'}`}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* NOTES */}
      {tab === 'notes' && (
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-stone-700 mb-3">Add Note</h3>
            <textarea
              className="textarea mb-3"
              rows={3}
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="Session notes, observations, agreed actions…"
            />
            <button onClick={addNote} disabled={savingNote || !noteText.trim()} className="btn-primary">
              {savingNote ? 'Saving…' : 'Save Note'}
            </button>
          </div>

          {notes.length === 0 && (
            <div className="text-center text-stone-400 py-10">No notes yet. Add one above.</div>
          )}

          {notes.map((n: any) => (
            <div key={n.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm text-stone-700 whitespace-pre-wrap flex-1">{n.content}</p>
                <button onClick={() => deleteNote(n.id)} className="text-stone-300 hover:text-red-400 transition-colors flex-shrink-0 mt-0.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-xs text-stone-400 mt-3">
                {n.coach?.full_name ?? 'Coach'} · {format(new Date(n.created_at), 'MMM d, yyyy · h:mm a')}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* TASKS */}
      {tab === 'tasks' && (
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-stone-700 mb-3">Add Task</h3>
            <div className="flex gap-3 mb-3">
              <input className="input flex-1" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="Task title" />
              <input type="date" className="input w-44" value={taskDue} onChange={e => setTaskDue(e.target.value)} />
            </div>
            <button onClick={addTask} disabled={savingTask || !taskTitle.trim()} className="btn-primary">
              {savingTask ? 'Adding…' : 'Add Task'}
            </button>
          </div>

          {tasks.length === 0 && (
            <div className="text-center text-stone-400 py-10">No tasks yet.</div>
          )}

          {tasks.map(t => (
            <div key={t.id} className="card p-5 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${t.status === 'completed' ? 'line-through text-stone-400' : 'text-stone-800'}`}>{t.title}</p>
                {t.due_date && <p className="text-xs text-stone-400 mt-0.5">Due {format(new Date(t.due_date), 'MMM d, yyyy')}</p>}
              </div>
              <select
                value={t.status}
                onChange={e => updateTaskStatus(t.id, e.target.value as Task['status'])}
                className="text-xs border border-stone-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <button onClick={() => deleteTask(t.id)} className="text-stone-300 hover:text-red-400 transition-colors flex-shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* GOALS */}
      {tab === 'goals' && (
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-stone-700 mb-3">Add Goal</h3>
            <input className="input mb-3" value={goalTitle} onChange={e => setGoalTitle(e.target.value)} placeholder="Goal title" />
            <textarea className="textarea mb-3" rows={2} value={goalDesc} onChange={e => setGoalDesc(e.target.value)} placeholder="Description (optional)" />
            <button onClick={addGoal} disabled={savingGoal || !goalTitle.trim()} className="btn-primary">
              {savingGoal ? 'Adding…' : 'Add Goal'}
            </button>
          </div>

          {goals.length === 0 && (
            <div className="text-center text-stone-400 py-10">No goals yet.</div>
          )}

          {goals.map(g => (
            <div key={g.id} className="card p-5 flex items-start gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-stone-800">{g.title}</p>
                {g.description && <p className="text-sm text-stone-500 mt-1">{g.description}</p>}
                <p className="text-xs text-stone-400 mt-2">{format(new Date(g.created_at), 'MMM d, yyyy')}</p>
              </div>
              <select
                value={g.status}
                onChange={e => updateGoalStatus(g.id, e.target.value as Goal['status'])}
                className="text-xs border border-stone-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="active">Active</option>
                <option value="achieved">Achieved</option>
                <option value="paused">Paused</option>
              </select>
              <button onClick={() => deleteGoal(g.id)} className="text-stone-300 hover:text-red-400 transition-colors flex-shrink-0 mt-0.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
