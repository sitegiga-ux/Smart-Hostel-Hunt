import React from 'react'
import { Users, Wifi, Wind, Droplets, AlertCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const facilityIcons = {
  wifi: <Wifi className="w-4 h-4" />,
  ac: <Wind className="w-4 h-4" />,
  geyser: <Droplets className="w-4 h-4" />,
  tv: <AlertCircle className="w-4 h-4" />,
  fridge: <Users className="w-4 h-4" />,
  balcony: <Users className="w-4 h-4" />,
  laundry: <Users className="w-4 h-4" />,
  security: <AlertCircle className="w-4 h-4" />,
}

function RoomCard({ room, hostelId }) {
  const navigate = useNavigate()

  const handleViewDetails = () => {
    navigate(`/room/${room._id}`, { state: { hostelId } })
  }

  return (
    <div className="bg-white rounded-lg border border-teal-100 overflow-hidden hover:shadow-lg transition-shadow">
      {/* Room Image */}
      {room.images?.[0] && (
        <div className="h-40 overflow-hidden bg-teal-100">
          <img src={room.images[0]} alt={`Room ${room.roomNumber}`} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Room Info */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-teal-900">Room {room.roomNumber}</h3>
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
            room.status === 'available' ? 'bg-green-100 text-green-800' :
            room.status === 'occupied' ? 'bg-orange-100 text-orange-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {room.status}
          </span>
        </div>

        <p className="text-sm text-teal-600 mb-3">{room.roomType === 'private' ? 'Private Room' : 'Shared Room'}</p>

        {/* Capacity & Occupancy */}
        <div className="flex items-center gap-2 mb-3 text-sm text-teal-700">
          <Users className="w-4 h-4" />
          <span>{room.currentOccupancy} / {room.capacity} beds occupied</span>
        </div>

        {/* Monthly Rent */}
        <div className="mb-3">
          <p className="text-2xl font-bold text-teal-600">Rs. {room.monthlyRent.toLocaleString()}</p>
          <p className="text-xs text-teal-500">/month</p>
        </div>

        {/* Facilities */}
        {room.facilities?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {room.facilities.slice(0, 4).map(facility => (
              <div key={facility} className="flex items-center gap-1 bg-teal-50 px-2 py-1 rounded text-xs text-teal-700">
                {facilityIcons[facility] || <span>•</span>}
                <span className="capitalize">{facility}</span>
              </div>
            ))}
            {room.facilities.length > 4 && (
              <span className="text-xs text-teal-500 px-2 py-1">+{room.facilities.length - 4} more</span>
            )}
          </div>
        )}

        {/* View Details Button */}
        <button
          onClick={handleViewDetails}
          className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          View Details
        </button>
      </div>
    </div>
  )
}

export default RoomCard
