import React from "react"
import {
  Wifi,
  Snowflake,
  Zap,
  ShieldCheck,
  UtensilsCrossed,
  CookingPot,
  Dumbbell,
  WashingMachine,
  Car,
} from "lucide-react"

const facilityIcons = {
  WiFi: Wifi,
  AC: Snowflake,
  Generator: Zap,
  UPS: Zap,
  Security: ShieldCheck,
  Mess: UtensilsCrossed,
  Kitchen: CookingPot,
  Gym: Dumbbell,
  Laundry: WashingMachine,
  Parking: Car,
}

function FacilitiesGrid({ facilities = [] }) {
  // ✅ Ensure it's always an array
  const safeFacilities = Array.isArray(facilities) ? facilities : []

  // ✅ If no facilities, show fallback UI
  if (safeFacilities.length === 0) {
    return (
      <div className="p-4 bg-teal-50 rounded-xl text-center">
        <span className="text-sm text-teal-600 font-medium">
          No facilities listed
        </span>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {safeFacilities.map((facility, index) => {
        const Icon = facilityIcons[facility] || ShieldCheck

        return (
          <div
            key={`${facility}-${index}`} // ✅ prevents duplicate key issue
            className="flex items-center gap-3 p-3 bg-teal-50 rounded-xl"
          >
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
              <Icon className="w-4 h-4 text-teal-600" />
            </div>

            <span className="text-sm font-medium text-teal-700">
              {facility}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default FacilitiesGrid
