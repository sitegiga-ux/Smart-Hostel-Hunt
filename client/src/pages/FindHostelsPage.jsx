import React, { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import HostelCard from '../components/HostelCard.jsx'
import Footer from '../components/Footer.jsx'
import { hostels as api } from '../services/api.js'
import { Search, SlidersHorizontal, X, SearchX, MapPin, ArrowUpDown, Loader } from 'lucide-react'
import { facilityOptions, GENDER_TYPES } from '../constant/index.js' 

function FindHostelsPage() {
  const [searchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [activeSearch, setActiveSearch] = useState(initialQuery)
  const [sortBy, setSortBy] = useState('default')
  const [allHostels, setAllHostels] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    rent: '',
    gender: '',
    facility: '',
    city: '',
  })
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  // Fetch hostels on mount
  useEffect(() => {
    const fetchHostels = async () => {
      try {
        setIsLoading(true)
        setError('')
        const { data } = await api.list()
        setAllHostels(data.hostels || [])
      } catch (err) {
        console.error('Error fetching hostels:', err)
        setError('Failed to load hostels. Please try again later.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchHostels()
  }, [])

  const handleSearch = () => {
    setActiveSearch(searchQuery)
  }

  const filteredHostels = useMemo(() => {
    let result = allHostels.filter((hostel) => {
      if (activeSearch) {
        const query = activeSearch.toLowerCase()
        const matchesSearch =
          hostel.name?.toLowerCase().includes(query) ||
          hostel.city?.toLowerCase().includes(query)
        if (!matchesSearch) return false
      }

      const genderMatch = filters.gender ? (hostel.genderPolicy === filters.gender || (filters.gender === '' && hostel.genderPolicy === 'both')) : true
      if (filters.gender && hostel.genderPolicy !== filters.gender && !(filters.gender === '' && hostel.genderPolicy === 'both')) return false
      const rent= (hostel.minRent + hostel.maxRent) / 2;
      if (filters.rent) {
        const [min, max] = filters.rent.split('-').map(Number);
        console.log('Checking rent:', rent, 'against', min, max)
        if (rent < min || rent >   max) return false
      }

      if (filters.facility) {
        if (!hostel.facilities?.includes(filters.facility)) return false
      }

      if (filters.city) {
        if (!hostel.city?.toLowerCase().includes(filters.city.toLowerCase())) return false
      }

      return true
    })

    if (sortBy === 'price-low') result.sort((a, b) => a.minRent - b.minRent)
    else if (sortBy === 'price-high') result.sort((a, b) => b.maxRent - a.maxRent)
    else if (sortBy === 'rating') result.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0))

    return result
  }, [activeSearch, filters, sortBy, allHostels])

  const clearFilters = () => {
    setFilters({ rent: '', gender: '', facility: '', city: '' })
    setSearchQuery('')
    setActiveSearch('')
    setSortBy('default')
  }

  const hasFilters = filters.rent || filters.gender || filters.facility || filters.city || activeSearch

  const cities = [...new Set(allHostels.map(h => h.city).filter(Boolean))]

  const rentOptions = [
    { label: 'Any Price', value: '' },
    { label: 'Under PKR 10,000', value: '0-10000' },
    { label: 'PKR 10,000 - 15,000', value: '10000-15000' },
    { label: 'PKR 15,000 - 20,000', value: '15000-20000' },
    { label: 'Above PKR 20,000', value: '20000-100000' },
  ]



  return (
    <div className="min-h-screen bg-teal-50/30">
      <Navbar />

      {/* Search Header */}
      <div className="bg-white border-b border-teal-100">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-teal-900 mb-1">Find Hostels</h1>
              <p className="text-sm text-teal-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                Browse verified hostels near universities across Pakistan
              </p>
            </div>
            <div className="w-full md:w-auto flex items-center gap-2">
              <div className="flex-1 md:w-80 flex items-center bg-teal-50 rounded-xl px-4 py-2.5">
                <Search className="w-4 h-4 text-teal-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search university, city, or hostel..."
                  className="w-full ml-2.5 text-sm text-teal-800 placeholder-teal-400 outline-none bg-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                {searchQuery && (
                  <button
                    onClick={() => { setSearchQuery(''); setActiveSearch('') }}
                    className="ml-2 text-teal-400 hover:text-teal-600"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                onClick={handleSearch}
                className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl transition-colors shrink-0"
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </div>
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Filters -- Desktop */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="bg-white rounded-xl border border-teal-100 p-5 sticky top-20">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2 text-teal-700">
                  <SlidersHorizontal className="w-4 h-4" />
                  <span className="text-sm font-bold">Filters</span>
                </div>
                {hasFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-xs text-teal-500 hover:text-teal-700 font-medium transition-colors"
                  >
                    Clear all 
                  </button>
                )}
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-teal-600 uppercase tracking-wider mb-2">City</label>
                  <select
                    value={filters.city}
                    onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-teal-200 rounded-lg text-teal-700 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  >
                    <option value="">All Cities</option>
                    {cities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-600 uppercase tracking-wider mb-2">Price Range</label>
                  <select
                    value={filters.rent}
                    onChange={(e) => setFilters({ ...filters, rent: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm border border-teal-200 rounded-lg text-teal-700 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  >
                    {rentOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                  
                <div>
                  <label className="block text-xs font-semibold text-teal-600 uppercase tracking-wider mb-2">Gender</label>
                  <div className="flex gap-2">
                    {['', 'boys', 'girls'].map((g) => {
                      const labels = { '': 'both', 'boys': 'boys', 'girls': 'girls' }
                      return (
                      <button
                        key={g}
                        onClick={() => setFilters({ ...filters, gender: g })}
                        className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                          filters.gender === g
                            ? 'bg-teal-600 text-white'
                            : 'bg-teal-50 text-teal-600 hover:bg-teal-100'
                        }`}
                      >
                        {labels[g]}
                      </button>
                    )})
                    }
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-teal-600 uppercase tracking-wider mb-2">Facilities</label>
                  <div className="flex flex-wrap gap-1.5">
                    {facilityOptions.map((f) => (
                      <button
                        key={f}
                        onClick={() => setFilters({ ...filters, facility: filters.facility === f ? '' : f })}
                        className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
                          filters.facility === f
                            ? 'bg-teal-600 text-white'
                            : 'bg-teal-50 text-teal-600 hover:bg-teal-100'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Mobile filter toggle */}
          <div className="lg:hidden">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-teal-200 rounded-xl text-sm font-medium text-teal-700 hover:bg-teal-50 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {hasFilters && (
                <span className="w-5 h-5 bg-teal-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  !
                </span>
              )}
            </button>

            {showMobileFilters && (
              <div className="mt-3 bg-white rounded-xl border border-teal-100 p-4 space-y-4">
                <select
                  value={filters.city}
                  onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm border border-teal-200 rounded-lg text-teal-700 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">All Cities</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={filters.rent}
                  onChange={(e) => setFilters({ ...filters, rent: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm border border-teal-200 rounded-lg text-teal-700 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {rentOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <div className="flex gap-2">
                  {['', 'male', 'female'].map((g) => {
                    const labels = { '': 'All', 'male': 'Boys', 'female': 'Girls' }
                    return (
                    <button
                      key={g}
                      onClick={() => setFilters({ ...filters, gender: g })}
                      className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                        filters.gender === g
                          ? 'bg-teal-600 text-white'
                          : 'bg-teal-50 text-teal-600 hover:bg-teal-100'
                      }`}
                    >
                      {labels[g]}
                    </button>
                  )})}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {facilityOptions.map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilters({ ...filters, facility: filters.facility === f ? '' : f })}
                      className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-all ${
                        filters.facility === f
                          ? 'bg-teal-600 text-white'
                          : 'bg-teal-50 text-teal-600 hover:bg-teal-100'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                {hasFilters && (
                  <button
                    onClick={clearFilters}
                    className="w-full py-2 text-sm text-teal-600 font-medium border border-teal-200 rounded-lg hover:bg-teal-50 transition-colors"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Results */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-sm text-teal-500">
                  {activeSearch && <span className="text-teal-700 font-medium">Results for "{activeSearch}" - </span>}
                  {filteredHostels.length} hostel{filteredHostels.length !== 1 ? 's' : ''} found
                </p>
              </div>
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-3.5 h-3.5 text-teal-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-sm border border-teal-200 rounded-lg px-3 py-1.5 text-teal-700 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                >
                  <option value="default">Sort by: Default</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rating</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-teal-100">
                <Loader className="w-10 h-10 text-teal-600 animate-spin mb-3" />
                <p className="text-teal-600 font-medium">Loading hostels...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-xl border border-teal-100">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <SearchX className="w-8 h-8 text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-red-800 mb-2">Error loading hostels</h3>
                <p className="text-sm text-red-600 max-w-md mb-4">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-5 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : filteredHostels.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredHostels.map((hostel) => (
                  <HostelCard key={hostel._id} hostel={hostel} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-xl border border-teal-100">
                <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                  <SearchX className="w-8 h-8 text-teal-400" />
                </div>
                <h3 className="text-lg font-semibold text-teal-800 mb-2">No hostels found</h3>
                <p className="text-sm text-teal-500 max-w-md mb-4">
                  Try changing your filters or searching for a different city.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-5 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default FindHostelsPage
