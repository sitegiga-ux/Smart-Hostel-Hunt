import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import RoomCard from '../components/RoomCard.jsx'
import { hostels as api, rooms as roomsAPI } from '../services/api.js'
import {
  ArrowLeft, Star, MapPin, BadgeCheck, Wifi, Wind, Zap, Shield,
  UtensilsCrossed, CookingPot, Dumbbell, WashingMachine, Car,
  Sparkles, MessageSquare, ChevronLeft, ChevronRight, X, Upload,
  Calendar, BedDouble, Phone, Info, MapPinned, Loader, AlertCircle, Building2
} from 'lucide-react'

const facilityIcons = {
  WiFi: Wifi,
  AC: Wind,
  Generator: Zap,
  Security: Shield,
  Mess: UtensilsCrossed,
  Kitchen: CookingPot,
  Gym: Dumbbell,
  Laundry: WashingMachine,
  Parking: Car,
  UPS: Zap,
}

function HostelDetailPage() {
  const { id } = useParams()
  const [hostel, setHostel] = useState(null)
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [currentImage, setCurrentImage] = useState(0)

  useEffect(() => {
    const fetchHostel = async () => {
      try {
        setLoading(true)
        const response = await api.getById(id)
        const hostelData = response.data?.hostel || response.data
        setHostel(hostelData)
        setError('')
        
        // Fetch rooms for this hostel
        try {
          const roomsResponse = await roomsAPI.getByHostel(id)
          const roomsData = Array.isArray(roomsResponse.data) ? roomsResponse.data : roomsResponse.data?.rooms || []
          setRooms(roomsData)
        } catch (roomErr) {
          console.log('Could not fetch rooms:', roomErr)
          setRooms([])
        }
      } catch (err) {
        console.error('Error fetching hostel:', err)
        setError(err.response?.data?.message || 'Failed to load hostel details')
        setHostel(null)
        setRooms([])
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchHostel()
    }
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen bg-teal-50/30">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <Loader className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-bold text-teal-800">Loading hostel details...</h2>
        </div>
      </div>
    )
  }

  if (error || !hostel) {
    return (
      <div className="min-h-screen bg-teal-50/30">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-teal-800 mb-2">{error || 'Hostel not found'}</h2>
          <Link to="/" className="text-teal-600 hover:text-teal-700 text-sm font-medium">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const nextImage = () => {
    const images = hostel?.images || []
    if (images.length > 0) {
      setCurrentImage((prev) => (prev + 1) % images.length)
    }
  }
  
  const prevImage = () => {
    const images = hostel?.images || []
    if (images.length > 0) {
      setCurrentImage((prev) => (prev - 1 + images.length) % images.length)
    }
  }

  return (
    <div className="min-h-screen bg-teal-50/30">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-teal-600 hover:text-teal-700 font-medium mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to search
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <div className="bg-white rounded-xl border border-teal-100 overflow-hidden">
              <div className="relative bg-teal-100 h-64 md:h-96 flex items-center justify-center">
                {hostel?.images && hostel.images.length > 0 ? (
                  <>
                    <img
                      src={hostel.images[currentImage]}
                      alt={`${hostel.name} - Image ${currentImage + 1}`}
                      className="w-full h-full object-cover"
                      crossOrigin="anonymous"
                    />
                    <button
                      onClick={prevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-md"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="w-5 h-5 text-teal-700" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-md"
                      aria-label="Next image"
                    >
                      <ChevronRight className="w-5 h-5 text-teal-700" />
                    </button>
                  </>
                ) : (
                  <div className="text-teal-400 text-center">
                    <Building2 className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-sm">No images available</p>
                  </div>
                )}
              </div>

              {hostel?.images && hostel.images.length > 0 && (
                <>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {hostel.images.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentImage(i)}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          i === currentImage ? 'bg-white' : 'bg-white/50'
                        }`}
                        aria-label={`Go to image ${i + 1}`}
                      />
                    ))}
                  </div>

                  <div className="flex gap-2 p-3 overflow-x-auto">
                    {hostel.images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentImage(i)}
                        className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-colors ${
                          i === currentImage ? 'border-teal-500' : 'border-transparent'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" crossOrigin="anonymous" />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Hostel Info */}
            <div className="bg-white rounded-xl border border-teal-100 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-2xl font-bold text-teal-900">{hostel.name}</h1>
                    {hostel.verified && (
                      <span className="bg-teal-100 text-teal-700 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-teal-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {hostel.address}
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-lg">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span className="text-sm font-bold text-amber-700">{hostel.rating ?? 0}</span>
                  <span className="text-xs text-amber-500">({hostel.reviews ?? 0} reviews)</span>
                </div>
              </div>
              <p className="text-sm text-teal-700 leading-relaxed">{hostel.description}</p>
            </div>

            {/* AI Review Summary */}
            <div className="bg-gradient-to-br from-teal-50 to-teal-100/50 rounded-xl border border-teal-200 p-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-teal-800">AI Review Summary</h3>
                  <p className="text-xs text-teal-500">Powered by AI analysis of {hostel.reviews} student reviews</p>
                </div>
              </div>
              <p className="text-sm text-teal-700 leading-relaxed bg-white/60 rounded-lg p-4 border border-teal-100">
                {hostel.aiSummary || 'No AI summary available yet.'}
              </p>
            </div>

            {/* Facilities */}
            <div className="bg-white rounded-xl border border-teal-100 p-6">
              <h3 className="text-base font-bold text-teal-900 mb-4">Facilities</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {hostel.facilities && Array.isArray(hostel.facilities) && hostel.facilities.length > 0 ? (
                  hostel.facilities.map((facility) => {
                    const IconComp = facilityIcons[facility] || Info
                    return (
                      <div
                        key={facility}
                      className="flex items-center gap-3 p-3 bg-teal-50/50 rounded-lg"
                    >
                      <div className="w-9 h-9 bg-teal-100 rounded-lg flex items-center justify-center shrink-0">
                        <IconComp className="w-4 h-4 text-teal-600" />
                      </div>
                      <span className="text-sm font-medium text-teal-700">{facility}</span>
                    </div>
                    )
                  })
                ) : (
                  <p className="text-sm text-teal-500 col-span-full italic">No facilities listed</p>
                )}
              </div>
            </div>

            {/* Hostel Rules */}
            <div className="bg-white rounded-xl border border-teal-100 p-6">
              <h3 className="text-base font-bold text-teal-900 mb-4">Hostel Rules</h3>
              <ul className="space-y-2">
                {hostel.rules && Array.isArray(hostel.rules) && hostel.rules.length > 0 ? (
                  hostel.rules.map((rule, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-teal-700">
                      <span className="w-5 h-5 bg-teal-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-xs font-semibold text-teal-600">{i + 1}</span>
                      </span>
                      {rule}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-teal-500 italic">No rules specified</li>
                )}
              </ul>
            </div>

            {/* Map Placeholder */}
            <div className="bg-white rounded-xl border border-teal-100 p-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPinned className="w-5 h-5 text-teal-600" />
                <h3 className="text-base font-bold text-teal-900">Location</h3>
              </div>
              <div className="w-full h-64 bg-teal-50 rounded-lg flex flex-col items-center justify-center border border-teal-100">
                <MapPin className="w-10 h-10 text-teal-300 mb-2" />
                <p className="text-sm font-medium text-teal-600">{hostel.address}</p>
                <p className="text-xs text-teal-400 mt-1">
                  {hostel.distance} from {hostel.university}
                </p>
                <p className="text-xs text-teal-400 mt-3 bg-teal-100 px-3 py-1 rounded-full">
                  Map integration (Leaflet.js) will render here
                </p>
              </div>
            </div>

            {/* Available Rooms */}
            <div className="bg-white rounded-xl border border-teal-100 p-6">
              <h3 className="text-base font-bold text-teal-900 mb-4">Available Rooms</h3>
              {rooms && rooms.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {rooms.map(room => (
                    <RoomCard key={room._id} room={room} hostelId={id} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Building2 className="w-12 h-12 text-teal-200 mx-auto mb-2" />
                  <p className="text-sm text-teal-600">No rooms available at the moment</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar - Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-teal-100 p-6 sticky top-24">
              <div className="mb-4">
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-2xl font-bold text-teal-700">PKR {hostel?.maxRent?.toLocaleString()}</span>
                  <span className="text-sm text-teal-500">/ month</span>
                </div>
                <p className="text-xs text-teal-400">Range: PKR {hostel?.rentRange}</p>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-teal-500">Gender Policy</span>
                  <span className="font-medium text-teal-700">{hostel.genderPolicy || 'Not specified'}</span>
                </div>
                {hostel.distance && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-teal-500">Distance</span>
                    <span className="font-medium text-teal-700">{hostel.distance}</span>
                  </div>
                )}
                {hostel.university && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-teal-500">University</span>
                    <span className="font-medium text-teal-700 text-right max-w-[180px]">{hostel.university}</span>
                  </div>
                )}
              </div>

              <hr className="border-teal-100 my-4" />

              <a
                href={`https://wa.me/92${hostel?.ownerPhone?.replace(/^0/, '').replace(/-/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 border border-teal-200 text-teal-700 text-sm font-medium rounded-lg hover:bg-teal-50 transition-colors flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default HostelDetailPage
