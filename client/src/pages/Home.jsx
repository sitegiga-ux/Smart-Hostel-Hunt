import React, { useState, useMemo } from 'react'
import Navbar from '../components/Navbar.jsx'
import HeroSearch from '../components/HeroSearch.jsx'
import FilterBar from '../components/FilterBar.jsx'
import HostelCard from '../components/HostelCard.jsx'
import Footer from '../components/Footer.jsx'
import { hostels } from '../data/mockData.js'
import { SearchX } from 'lucide-react'

function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [filters, setFilters] = useState({
    rent: '',
    gender: '',
    facility: '',
  })

  const handleSearch = () => {
    setActiveSearch(searchQuery)
  }

  const filteredHostels = useMemo(() => {
    return hostels.filter((hostel) => {
      if (activeSearch) {
        const query = activeSearch.toLowerCase()
        const matchesSearch =
          hostel.name.toLowerCase().includes(query) ||
          hostel.city.toLowerCase().includes(query) ||
          hostel.university.toLowerCase().includes(query)
        if (!matchesSearch) return false
      }

      if (filters.gender && hostel.gender !== filters.gender) return false

      if (filters.rent) {
        const [min, max] = filters.rent.split('-').map(Number)
        if (hostel.rent < min || hostel.rent > max) return false
      }

      if (filters.facility) {
        if (!hostel.facilities.includes(filters.facility)) return false
      }

      return true
    })
  }, [activeSearch, filters])

  const clearFilters = () => {
    setFilters({ rent: '', gender: '', facility: '' })
    setSearchQuery('')
    setActiveSearch('')
  }

  return (
    <div className="min-h-screen bg-teal-50/30">
      <Navbar />
      <HeroSearch
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearch={handleSearch}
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
              {activeSearch ? `Results for "${activeSearch}"` : 'Available Hostels'}
            </h2>
            <p className="text-sm text-teal-500 mt-0.5">
              {filteredHostels.length} hostel{filteredHostels.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>

        {filteredHostels.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHostels.map((hostel) => (
              <HostelCard key={hostel.id} hostel={hostel} />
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


// import React from 'react'
// import Navbar from '../components/Navbar.jsx'
// import HeroSearch from '../components/HeroSearch.jsx'
// import FilterBar from '../components/FilterBar.jsx'
// import HostelCard from '../components/HostelCard.jsx'
// import ImageGallery from '../components/ImageGallery.jsx'
// import FacilitiesGrid from '../components/FacilitiesGrid.jsx'
// import Footer from '../components/Footer.jsx'
// import PaymentModal from '../components/PaymentModal.jsx'

// const Home = () => {
//   return (
//     <>
//       <Navbar />
//       <HeroSearch/>
//       <FilterBar/>
//       <HostelCard/>
//       <ImageGallery/>
//       <FacilitiesGrid/>
//       <PaymentModal/>
//       <Footer/>
//     </>
//   )
// }

// export default Home
