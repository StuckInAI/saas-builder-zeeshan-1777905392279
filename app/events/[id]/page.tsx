'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

type Event = {
  id: string
  title: string
  description: string
  created_at: string
}

export default function EventPage() {
  const params = useParams()
  const id = params?.id as string
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function fetchEvent() {
    setLoading(true)
    setError(null)
    try {
      const { createClient } = await import('@supabase/supabase-js')
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      if (!url || !key) {
        setError('Supabase is not configured.')
        return
      }
      const supabase = createClient(url, key)
      const { data, error: err } = await supabase.from('events').select('*').eq('id', id).single()
      if (err) throw err
      setEvent(data)
    } catch (e) {
      setError('Event not found or failed to load.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) fetchEvent()
  }, [id])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-brand-600 hover:text-brand-800 mb-8 transition-colors">
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
          </svg>
          Back to Events
        </Link>

        {loading && (
          <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-2/3 mb-6" />
            <div className="space-y-3">
              <div className="h-4 bg-gray-100 rounded w-full" />
              <div className="h-4 bg-gray-100 rounded w-5/6" />
              <div className="h-4 bg-gray-100 rounded w-4/6" />
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-6 text-center">
            <p className="font-medium">{error}</p>
            <Link href="/" className="mt-3 inline-block text-sm underline hover:no-underline">Return to listings</Link>
          </div>
        )}

        {!loading && !error && event && (
          <article className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
            <div className="mb-2">
              <span className="inline-block bg-brand-100 text-brand-700 text-xs font-semibold px-3 py-1 rounded-full">Event</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mt-3 mb-4">{event.title}</h1>
            <p className="text-xs text-gray-400 mb-6">
              Posted on{' '}
              {new Date(event.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
              {event.description}
            </div>
          </article>
        )}
      </main>
    </div>
  )
}
