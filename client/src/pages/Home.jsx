import React, { useState, useEffect, useMemo } from 'react'
import Navbar from '../components/Navbar.jsx'
import HeroSearch from '../components/HeroSearch.jsx'
import FilterBar from '../components/FilterBar.jsx'
import HostelCard from '../components/HostelCard.jsx'
import Footer from '../components/Footer.jsx'
import { hostels as api } from '../services/api.js'
import { SearchX, Loader } from 'lucide-react'

function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const [allHostels, setAllHostels] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    rent: '',
    gender: '',
    facility: '',
  })

  // Fetch hostels on mount
  useEffect(() => {
    const fetchHostels = async () => {
      try {
        setIsLoading(true)
        setError('')
        const { data } = await api.list()
        console.log('Fetched hostels:', data)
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

  const filteredHostels = useMemo(() => {
    return allHostels.filter((hostel) => {
      // Search filter - search in name, city, university, and address
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesSearch =
          hostel.name?.toLowerCase().includes(query) ||
          hostel.city?.toLowerCase().includes(query) ||
          hostel.university?.toLowerCase().includes(query) ||
          hostel.address?.toLowerCase().includes(query)
        if (!matchesSearch) return false
      }

      // Gender filter
      if (filters.gender && hostel.genderPolicy !== filters.gender && !(filters.gender === '' && hostel.genderPolicy === 'both')) return false

      // Rent filter
      if (filters.rent) {
        const [min, max] = filters.rent.split('-').map(Number)
        if (hostel.minRent < min || hostel.maxRent > max) return false
      }

      // Facility filter
      if (filters.facility) {
        if (!hostel.facilities?.includes(filters.facility)) return false
      }

      return true
    })
  }, [searchQuery, filters, allHostels])

  const clearFilters = () => {
    setFilters({ rent: '', gender: '', facility: '' })
    setSearchQuery('')
  }

  return (
    <div className="min-h-screen bg-teal-50/30">
      <Navbar />
      <HeroSearch
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        <FilterBar
          filters={filters}
          setFilters={setFilters}
          onClear={clearFilters}
        />

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-teal-900">
              {searchQuery ? `Results for "${searchQuery}"` : 'Available Hostels'}
            </h2>
            <p className="text-sm text-teal-500 mt-0.5">
              {filteredHostels.length} hostel{filteredHostels.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader className="w-10 h-10 text-teal-600 animate-spin mb-3" />
            <p className="text-teal-600 font-medium">Loading hostels...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHostels.map((hostel) => (
              <HostelCard key={hostel._id} hostel={hostel} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
              <SearchX className="w-8 h-8 text-teal-400" />
            </div>
            <h3 className="text-lg font-semibold text-teal-800 mb-2">No hostels found</h3>
            <p className="text-sm text-teal-500 max-w-md mb-4">
              Try changing your filters or searching for a different university or city.
            </p>
            <button
              onClick={clearFilters}
              className="px-5 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default Home
