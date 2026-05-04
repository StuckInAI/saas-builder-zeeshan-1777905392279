import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🗓️</span>
            <span className="text-xl font-bold text-brand-700">EventBoard</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-gray-600 hover:text-brand-600 font-medium transition-colors"
            >
              Browse Events
            </Link>
            <Link
              href="/admin"
              className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
