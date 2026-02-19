import React from 'react'
import { Search } from 'lucide-react'

function HeroSearch({ searchQuery, setSearchQuery, onSearch }) {
  return (
    <section className="relative bg-teal-700 overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.2) 0%, transparent 50%),
                            radial-gradient(circle at 75% 75%, rgba(255,255,255,0.15) 0%, transparent 50%)`
        }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight mb-4">
            Find Your Perfect Hostel
            <span className="block text-teal-200">Near Your University</span>
          </h1>
          <p className="text-teal-100 text-base md:text-lg mb-8 leading-relaxed max-w-xl mx-auto">
            Discover verified hostels with real reviews, accurate pricing, and map-based search. Trusted by thousands of students across Pakistan.
          </p>

          <div className="bg-white rounded-2xl p-2 shadow-xl shadow-teal-900/20 max-w-2xl mx-auto">
            <div className="flex items-center gap-2">
              <div className="flex-1 flex items-center gap-3 px-4">
                <Search className="w-5 h-5 text-teal-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Enter university or city to find hostels nearby..."
                  className="w-full py-3 text-sm text-teal-900 placeholder-teal-400 outline-none bg-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && onSearch()}
                />
              </div>
              <button
                onClick={onSearch}
                className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl transition-colors shrink-0"
              >
                Search
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mt-6">
            {["University of Education", "UET Lahore", "FAST-NUCES", "Kinnaird College"].map((tag) => (
              <button
                key={tag}
                onClick={() => { setSearchQuery(tag); onSearch() }}
                className="px-3 py-1.5 text-xs font-medium text-teal-200 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSearch
