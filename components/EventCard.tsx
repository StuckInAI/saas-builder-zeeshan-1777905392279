import Link from 'next/link';
import { Event } from '@/types';

export default function EventCard({ event }: { event: Event }) {
  const formattedDate = new Date(event.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Link href={`/events/${event.id}`} className="block group">
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md hover:border-brand-300 transition-all duration-200 h-full flex flex-col">
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-900 group-hover:text-brand-700 transition-colors line-clamp-2 mb-2">
            {event.title}
          </h2>
          <p className="text-gray-600 text-sm line-clamp-3">{event.description}</p>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-100">
          <span className="text-xs text-gray-400">{formattedDate}</span>
        </div>
      </div>
    </Link>
  );
}
