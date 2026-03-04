import React from "react"
import { SlidersHorizontal, X } from "lucide-react"

function FilterBar({ filters = {}, setFilters = () => {}, onClear = () => {} }) {
  
  const {
    rent = "",
    gender = "",
    facility = "",
  } = filters

  const rentOptions = [
    { label: "Any Price", value: "" },
    { label: "Under 10,000", value: "0-10000" },
    { label: "10,000 - 15,000", value: "10000-15000" },
    { label: "15,000 - 20,000", value: "15000-20000" },
    { label: "Above 20,000", value: "20000-100000" },
  ]

  const genderOptions = [
    { label: "All", value: "" },
    { label: "Boys", value: "male" },
    { label: "Girls", value: "female" },
  ]

  const facilityOptions = [
    "WiFi",
    "AC",
    "Generator",
    "Security",
    "Mess",
    "Kitchen",
    "Gym",
    "Laundry",
    "Parking",
  ]

  const hasFilters = rent || gender || facility

  return (
    <div className="bg-white border border-teal-100 rounded-xl p-4 mb-6">
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-teal-700">
          <SlidersHorizontal className="w-4 h-4" />
          <span className="text-sm font-semibold">Filters</span>
        </div>

        {hasFilters ? (
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-xs text-teal-500 hover:text-teal-700 transition-colors"
          >
            <X className="w-3 h-3" />
            Clear all
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3">
        
        {/* Rent */}
        <select
          value={rent}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              rent: e.target.value,
            }))
          }
          className="px-3 py-2 text-sm border border-teal-200 rounded-lg text-teal-700 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        >
          {rentOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Gender */}
        <select
          value={gender}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              gender: e.target.value,
            }))
          }
          className="px-3 py-2 text-sm border border-teal-200 rounded-lg text-teal-700 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        >
          {genderOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Facility */}
        <select
          value={facility}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              facility: e.target.value,
            }))
          }
          className="px-3 py-2 text-sm border border-teal-200 rounded-lg text-teal-700 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        >
          <option value="">All Facilities</option>
          {facilityOptions.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>

      </div>
    </div>
  )
}

export default FilterBar
