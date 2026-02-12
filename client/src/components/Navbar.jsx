// import React from 'react'

// const Navbar = () => {
//   return (
//     <div>
//       navbar
//     </div>
//   )
// }

// export default Navbar



import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="bg-blue-600 p-4">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-white text-2xl font-bold">
          🏨 SmartHostelHunt
        </Link>
        
        <div className="space-x-6">
          <Link to="/" className="text-white hover:text-blue-200">Home</Link>
          <Link to="/dashboard" className="text-white hover:text-blue-200">Dashboard</Link>
          <Link to="/hostels" className="text-white hover:text-blue-200">Hostels</Link>
          <Link to="/bookings" className="text-white hover:text-blue-200">Bookings</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
