'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import EventForm from '@/components/EventForm'

type Event = {
  id: string
  title: string
  description: string
  created_at: string
}

type FormData = {
  title: string
  description: string
}

function getSupabase() {
  const { createClient } = require('@supabase/supabase-js')
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) throw new Error('Missing Supabase environment variables.')
  return createClient(url, key)
}

export default function AdminPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [configError, setConfigError] = useState(false)

  async function fetchEvents() {
    setLoading(true)
    setError(null)
    try {
      const supabase = getSupabase()
      const { data, error: err } = await supabase
        .from('events')
        .select('*')
        .order('created_at', { ascending: false })
      if (err) throw err
      setEvents(data || [])
    } catch (e: any) {
      if (e?.message?.includes('Missing Supabase')) {
        setConfigError(true)
      } else {
        setError('Failed to load events.')
      }
    } finally {
      setLoading(false)
    }
  }

  function showSuccess(msg: string) {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(null), 3000)
  }

  async function handleCreate(data: FormData) {
    setSaving(true)
    try {
      const supabase = getSupabase()
      const { error: err } = await supabase.from('events').insert([{ title: data.title, description: data.description }])
      if (err) throw err
      showSuccess('Event created successfully!')
      setShowCreate(false)
      fetchEvents()
    } catch (e) {
      setError('Failed to create event.')
    } finally {
      setSaving(false)
    }
  }

  async function handleEdit(data: FormData) {
    if (!editingEvent) return
    setSaving(true)
    try {
      const supabase = getSupabase()
      const { error: err } = await supabase
        .from('events')
        .update({ title: data.title, description: data.description, updated_at: new Date().toISOString() })
        .eq('id', editingEvent.id)
      if (err) throw err
      showSuccess('Event updated successfully!')
      setEditingEvent(null)
      fetchEvents()
    } catch (e) {
      setError('Failed to update event.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      const supabase = getSupabase()
      const { error: err } = await supabase.from('events').delete().eq('id', id)
      if (err) throw err
      showSuccess('Event deleted.')
      setConfirmDeleteId(null)
      fetchEvents()
    } catch (e) {
      setError('Failed to delete event.')
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  if (configError) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-xl p-6">
            <p className="font-medium">Supabase is not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1 text-sm">Manage your event listings</p>
          </div>
          {!showCreate && !editingEvent && (
            <button
              onClick={() => setShowCreate(true)}
              className="bg-brand-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
              </svg>
              New Event
            </button>
          )}
        </div>

        {successMsg && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-xl px-5 py-3 mb-6 flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
            </svg>
            {successMsg}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-5 py-3 mb-6">{error}</div>
        )}

        {showCreate && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm mb-8">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Create New Event</h2>
            <EventForm onSubmit={handleCreate} onCancel={() => setShowCreate(false)} submitLabel="Create Event" loading={saving} />
          </div>
        )}

        {editingEvent && (
          <div className="bg-white rounded-xl border border-brand-200 p-6 shadow-sm mb-8">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Edit Event</h2>
            <EventForm
              initialData={{ title: editingEvent.title, description: editingEvent.description }}
              onSubmit={handleEdit}
              onCancel={() => setEditingEvent(null)}
              submitLabel="Update Event"
              loading={saving}
            />
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[undefined, undefined, undefined, undefined].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
            <span className="text-5xl">📋</span>
            <h2 className="mt-4 text-lg font-semibold text-gray-700">No events yet</h2>
            <p className="text-gray-400 text-sm mt-1">Create your first event above.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-1/3">Title</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-32">Date</th>
                  <th className="px-6 py-3 w-28" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 align-top">
                      <span className="line-clamp-2">{event.title}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 align-top">
                      <span className="line-clamp-2">{event.description}</span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-xs align-top whitespace-nowrap">
                      {new Date(event.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 align-top">
                      {confirmDeleteId === event.id ? (
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleDelete(event.id)} className="text-xs bg-red-600 text-white px-3 py-1 rounded-lg hover:bg-red-700 transition-colors">Confirm</button>
                          <button onClick={() => setConfirmDeleteId(null)} className="text-xs text-gray-500 hover:text-gray-700">Cancel</button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button onClick={() => { setEditingEvent(event); setShowCreate(false) }} className="text-xs text-brand-600 hover:text-brand-800 font-medium">Edit</button>
                          <button onClick={() => setConfirmDeleteId(event.id)} className="text-xs text-red-500 hover:text-red-700 font-medium">Delete</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
