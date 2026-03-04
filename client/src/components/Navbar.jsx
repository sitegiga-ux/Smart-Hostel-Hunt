import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Building2, Search, LogOut, User } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, user, logout } = useAuth()

  const isActive = (path) => location.pathname === path

  const handleLogout = async () => {
    await logout()
    navigate('/')
    setMenuOpen(false)
  }

  const getDashboardLink = () => {
    if (!isAuthenticated) return null
    if (user?.role === 'owner') return '/owner-dashboard'
    if (user?.role === 'admin') return '/admin'
    if (user?.role === 'student') return '/bookings'
    return null
  }

  const dashboardLink = getDashboardLink()

  return (
    <header className="bg-white border-b border-teal-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-teal-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-teal-800">
              Smart Hostel Hunt
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive('/') ? 'bg-teal-50 text-teal-700' : 'text-teal-600 hover:bg-teal-50'
              }`}
            >
              Home
            </Link>
            <Link
              to="/find-hostels"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                isActive('/find-hostels') ? 'bg-teal-50 text-teal-700' : 'text-teal-600 hover:bg-teal-50'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Find Hostels
            </Link>
            {isAuthenticated && dashboardLink && (
              <Link
                to={dashboardLink}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(dashboardLink) ? 'bg-teal-50 text-teal-700' : 'text-teal-600 hover:bg-teal-50'
                }`}
              >
                {user?.role === 'owner' ? 'Dashboard' : user?.role === 'admin' ? 'Admin' : 'Bookings'}
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-teal-50 rounded-lg">
                  <User className="w-4 h-4 text-teal-600" />
                  <span className="text-sm font-medium text-teal-700 capitalize">{user?.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive('/login') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
                  }`}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 text-teal-700"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-teal-100 px-4 py-4">
          <nav className="flex flex-col gap-2">
            <Link
              to="/"
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
              }`}
              onClick={() => setMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/find-hostels"
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/find-hostels') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
              }`}
              onClick={() => setMenuOpen(false)}
            >
              Find Hostels
            </Link>
            {isAuthenticated && dashboardLink && (
              <Link
                to={dashboardLink}
                className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive(dashboardLink) ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
                }`}
                onClick={() => setMenuOpen(false)}
              >
                {user?.role === 'owner' ? 'Dashboard' : user?.role === 'admin' ? 'Admin' : 'Bookings'}
              </Link>
            )}
            {isAuthenticated && user?.role === 'owner' && (
              <Link
                to="/create-hostel"
                className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/create-hostel') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
                }`}
                onClick={() => setMenuOpen(false)}
              >
                Create Hostel
              </Link>
            )}
            <hr className="border-teal-100 my-2" />
            {isAuthenticated ? (
              <>
                <div className="px-4 py-2.5 text-sm font-medium text-teal-700 capitalize">
                  {user?.name}
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2.5 text-sm font-medium text-teal-700 hover:bg-teal-50 rounded-lg"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2.5 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg text-center"
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}

export default Navbar















// import React, { useState, useRef, useEffect } from 'react'
// import { Link, useLocation, useNavigate } from 'react-router-dom'
// import { Menu, X, Building2, Search, User, ChevronDown, LogOut } from 'lucide-react'

// function Navbar() {
//   const [menuOpen, setMenuOpen] = useState(false)
//   const [profileOpen, setProfileOpen] = useState(false)
//   const [user, setUser] = useState(null)
//   const location = useLocation()
//   const navigate = useNavigate()
//   const profileRef = useRef(null)

//   const isActive = (path) => location.pathname === path

//   // Close profile dropdown when clicking outside
//   useEffect(() => {
//     function handleClickOutside(e) {
//       if (profileRef.current && !profileRef.current.contains(e.target)) {
//         setProfileOpen(false)
//       }
//     }
//     document.addEventListener('mousedown', handleClickOutside)
//     return () => document.removeEventListener('mousedown', handleClickOutside)
//   }, [])

//   const handleLogout = () => {
//     setUser(null)
//     setProfileOpen(false)
//     setMenuOpen(false)
//     navigate('/')
//   }

//   const getInitials = (name) => {
//     if (!name) return 'U'
//     return name
//       .split(' ')
//       .map((w) => w[0])
//       .join('')
//       .toUpperCase()
//       .slice(0, 2)
//   }

//   return (
//     <header className="bg-white border-b border-teal-100 sticky top-0 z-50">
//       <div className="max-w-7xl mx-auto px-4 lg:px-8">
//         <div className="flex items-center justify-between h-16">
//           {/* Logo */}
//           <Link to="/" className="flex items-center gap-2">
//             <div className="w-9 h-9 bg-teal-600 rounded-lg flex items-center justify-center">
//               <Building2 className="w-5 h-5 text-white" />
//             </div>
//             <span className="text-lg font-bold text-teal-800">Smart Hostel Hunt</span>
//           </Link>

//           {/* Desktop Nav Links */}
//           <nav className="hidden md:flex items-center gap-1">
//             <Link
//               to="/"
//               className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
//                 isActive('/') ? 'bg-teal-50 text-teal-700' : 'text-teal-600 hover:bg-teal-50'
//               }`}
//             >
//               Home
//             </Link>
//             <Link
//               to="/find-hostels"
//               className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
//                 isActive('/find-hostels') ? 'bg-teal-50 text-teal-700' : 'text-teal-600 hover:bg-teal-50'
//               }`}
//             >
//               <Search className="w-3.5 h-3.5" />
//               Find Hostels
//             </Link>
//             {/* Dashboard: only visible to hostelOwner */}
//             {user?.role === 'hostelOwner' && (
//               <Link
//                 to="/owner-dashboard"
//                 className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
//                   isActive('/owner-dashboard') ? 'bg-teal-50 text-teal-700' : 'text-teal-600 hover:bg-teal-50'
//                 }`}
//               >
//                 Dashboard
//               </Link>
//             )}
//           </nav>

//           {/* Desktop Right Side: Login/Register OR Profile Avatar */}
//           <div className="hidden md:flex items-center gap-3">
//             {user ? (
//               /* Logged In: Profile Avatar + Dropdown */
//               <div className="relative" ref={profileRef}>
//                 <button
//                   onClick={() => setProfileOpen(!profileOpen)}
//                   className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-teal-50 transition-colors"
//                   aria-label="Profile menu"
//                 >
//                   <div className="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center">
//                     <span className="text-xs font-bold text-white">{getInitials(user.name)}</span>
//                   </div>
//                   <span className="text-sm font-medium text-teal-700 max-w-[120px] truncate">{user.name}</span>
//                   <ChevronDown className={`w-3.5 h-3.5 text-teal-500 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
//                 </button>

//                 {profileOpen && (
//                   <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-teal-100 shadow-lg py-2 z-50">
//                     <div className="px-4 py-2.5 border-b border-teal-100">
//                       <p className="text-sm font-semibold text-teal-800 truncate">{user.name}</p>
//                       <p className="text-xs text-teal-500 truncate">{user.email}</p>
//                       <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-teal-50 text-teal-600">
//                         {user.role === 'hostelOwner' ? 'Hostel Owner' : 'Student'}
//                       </span>
//                     </div>
//                     <div className="py-1">
//                       <button
//                         onClick={() => { setProfileOpen(false) }}
//                         className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-teal-700 hover:bg-teal-50 transition-colors text-left"
//                       >
//                         <User className="w-4 h-4 text-teal-400" />
//                         Profile
//                       </button>
//                       <button
//                         onClick={handleLogout}
//                         className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
//                       >
//                         <LogOut className="w-4 h-4 text-red-400" />
//                         Logout
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             ) : (
//               /* Not Logged In: Login + Register buttons */
//               <>
//                 <Link
//                   to="/login"
//                   className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
//                     isActive('/login') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
//                   }`}
//                 >
//                   Login
//                 </Link>
//                 <Link
//                   to="/register"
//                   className="px-5 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
//                 >
//                   Register
//                 </Link>
//               </>
//             )}
//           </div>

//           {/* Mobile Hamburger */}
//           <button
//             className="md:hidden p-2 text-teal-700"
//             onClick={() => setMenuOpen(!menuOpen)}
//             aria-label={menuOpen ? 'Close menu' : 'Open menu'}
//           >
//             {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
//           </button>
//         </div>
//       </div>

//       {/* Mobile Menu */}
//       {menuOpen && (
//         <div className="md:hidden bg-white border-t border-teal-100 px-4 py-4">
//           <nav className="flex flex-col gap-2">
//             {/* Logged in: show user info at top */}
//             {user && (
//               <div className="flex items-center gap-3 px-4 py-3 bg-teal-50 rounded-xl mb-2">
//                 <div className="w-9 h-9 bg-teal-600 rounded-full flex items-center justify-center">
//                   <span className="text-xs font-bold text-white">{getInitials(user.name)}</span>
//                 </div>
//                 <div className="min-w-0">
//                   <p className="text-sm font-semibold text-teal-800 truncate">{user.name}</p>
//                   <p className="text-xs text-teal-500 truncate">{user.email}</p>
//                 </div>
//               </div>
//             )}

//             <Link
//               to="/"
//               className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
//                 isActive('/') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
//               }`}
//               onClick={() => setMenuOpen(false)}
//             >
//               Home
//             </Link>
//             <Link
//               to="/find-hostels"
//               className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
//                 isActive('/find-hostels') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
//               }`}
//               onClick={() => setMenuOpen(false)}
//             >
//               Find Hostels
//             </Link>

//             {/* Dashboard: only for hostelOwner */}
// {user?.role === "hostelOwner" && (
//   <Link
//     to="/owner-dashboard"
//     className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
//       isActive("/owner-dashboard")
//         ? "bg-teal-50 text-teal-700"
//         : "text-teal-700 hover:bg-teal-50"
//     }`}
//     onClick={() => setMenuOpen(false)}
//   >
//     Dashboard
//   </Link>
// )}


//             <hr className="border-teal-100 my-2" />

//             {user ? (
//               /* Logged in mobile: Profile + Logout */
//               <>
//                 <button
//                   className="px-4 py-2.5 text-sm font-medium text-teal-700 hover:bg-teal-50 rounded-lg text-left flex items-center gap-2"
//                   onClick={() => setMenuOpen(false)}
//                 >
//                   <User className="w-4 h-4 text-teal-400" />
//                   Profile
//                 </button>
//                 <button
//                   onClick={handleLogout}
//                   className="px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg text-left flex items-center gap-2"
//                 >
//                   <LogOut className="w-4 h-4 text-red-400" />
//                   Logout
//                 </button>
//               </>
//             ) : (
//               /* Not logged in mobile: Login + Register */
//               <>
//                 <Link
//                   to="/login"
//                   className="px-4 py-2.5 text-sm font-medium text-teal-700 hover:bg-teal-50 rounded-lg"
//                   onClick={() => setMenuOpen(false)}
//                 >
//                   Login
//                 </Link>
//                 <Link
//                   to="/register"
//                   className="px-4 py-2.5 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg text-center"
//                   onClick={() => setMenuOpen(false)}
//                 >
//                   Register
//                 </Link>
//               </>
//             )}
//           </nav>
//         </div>
//       )}
//     </header>
//   )
// }

// export default Navbar
