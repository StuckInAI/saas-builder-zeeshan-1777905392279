'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import EventCard from '@/components/EventCard'
import SearchBar from '@/components/SearchBar'

type Event = {
  id: string
  title: string
  description: string
  created_at: string
}

export default function Home() {
  const [events, setEvents] = useState<Event[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function fetchEvents() {
    setLoading(true)
    setError(null)
    try {
      const { createClient } = await import('@supabase/supabase-js')
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      if (!url || !key) {
        setError('Supabase is not configured. Please set environment variables.')
        return
      }
      const supabase = createClient(url, key)
      let query = supabase.from('events').select('*').order('created_at', { ascending: false })
      if (search.trim()) {
        query = query.or(`title.ilike.%${search.trim()}%,description.ilike.%${search.trim()}%`)
      }
      const { data, error: err } = await query
      if (err) throw err
      setEvents(data || [])
    } catch (e) {
      setError('Failed to load events. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [search])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="bg-gradient-to-br from-brand-700 to-brand-500 text-white py-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Discover Events</h1>
          <p className="text-brand-100 text-lg mb-8">Browse and search through upcoming events near you.</p>
          <div className="flex justify-center">
            <SearchBar value={search} onChange={setSearch} />
          </div>
        </div>
      </div>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {search && (
          <p className="text-sm text-gray-500 mb-6">
            Showing results for <span className="font-semibold text-gray-700">&ldquo;{search}&rdquo;</span>
          </p>
        )}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-4 bg-gray-100 rounded w-full mb-2" />
                <div className="h-4 bg-gray-100 rounded w-5/6 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-4/6" />
              </div>
            ))}
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-6 text-center">
            <p className="font-medium">{error}</p>
            <button onClick={fetchEvents} className="mt-3 text-sm underline hover:no-underline">Retry</button>
          </div>
        )}
        {!loading && !error && events.length === 0 && (
          <div className="text-center py-24">
            <span className="text-6xl">🔭</span>
            <h2 className="mt-4 text-xl font-semibold text-gray-700">{search ? 'No events match your search.' : 'No events yet.'}</h2>
            <p className="text-gray-400 mt-2 text-sm">{search ? 'Try a different keyword.' : 'Check back later!'}</p>
          </div>
        )}
        {!loading && !error && events.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
