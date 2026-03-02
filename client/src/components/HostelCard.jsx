import React from "react"
import { Link } from "react-router-dom"
import { Star, MapPin, BadgeCheck, Eye } from "lucide-react"

function HostelCard({ hostel }) {

  // ✅ If hostel not available, don't render
  if (!hostel) return null

  // ✅ Safe destructuring with defaults
  const {
    _id = "",
    images ,
    name = "Hostel Name",
    gender = "N/A", 
    verified = false,
    distance = "N/A",
    rating = 0,
    reviews = 0,
    university = "University",
    facilities = [],
    maxRent = 0,
    minRent = 0,
  } = hostel;

  const id=_id;

  const image = images && images.length > 0 ? images[0] : "https://placehold.co/600x400/EEE/31343C";

  const rent=(maxRent+minRent)/2;



  return (
    <div className="bg-white rounded-xl border border-teal-100 overflow-hidden hover:shadow-lg hover:shadow-teal-100/50 transition-all duration-300 group">
      
      <div className="relative overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
          crossOrigin="anonymous"
        />

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="bg-white/95 backdrop-blur-sm text-teal-700 text-xs font-semibold px-2.5 py-1 rounded-full">
            {gender}
          </span>

          {verified && (
            <span className="bg-teal-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
              <BadgeCheck className="w-3 h-3" />
              Verified
            </span>
          )}
        </div>

        <div className="absolute bottom-3 right-3">
          <span className="bg-white/95 backdrop-blur-sm text-teal-700 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {distance} from University
          </span>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-base font-semibold text-teal-900 leading-snug">
            {name}
          </h3>

          <div className="flex items-center gap-1 shrink-0">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-sm font-semibold text-teal-800">
              {rating}
            </span>
            <span className="text-xs text-teal-500">
              ({reviews})
            </span>
          </div>
        </div>

        <p className="text-xs text-teal-500 mb-3 flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          Near {university}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {(facilities || []).slice(0, 4).map((facility) => (
            <span
              key={facility}
              className="bg-teal-50 text-teal-600 text-xs px-2 py-0.5 rounded-md"
            >
              {facility}
            </span>
          ))}

          {facilities.length > 4 && (
            <span className="bg-teal-50 text-teal-600 text-xs px-2 py-0.5 rounded-md">
              +{facilities.length - 4}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-teal-50">
          <div>
            <span className="text-lg font-bold text-teal-700">
              PKR {Number(rent).toLocaleString()}
            </span>
            <span className="text-xs text-teal-500"> / month</span>
          </div>

          <Link
            to={`/hostel/${id}`}
            className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
            View Details
          </Link>
        </div>
      </div>
    </div>
  )
}

export default HostelCard
