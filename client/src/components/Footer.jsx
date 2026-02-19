import React from 'react'
import { Building2 } from 'lucide-react'

function Footer() {
  return (
    <footer className="bg-teal-800 text-teal-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold text-white">Smart Hostel Hunt</span>
            </div>
            <p className="text-sm text-teal-300 leading-relaxed">
              The trusted platform for university students to find verified hostels near their campuses across Pakistan.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Quick Links</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-sm text-teal-300 hover:text-white transition-colors">Find Hostels</a></li>
              <li><a href="#" className="text-sm text-teal-300 hover:text-white transition-colors">List Your Hostel</a></li>
              <li><a href="#" className="text-sm text-teal-300 hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="text-sm text-teal-300 hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Contact</h4>
            <ul className="space-y-2">
              <li className="text-sm text-teal-300">University of Education, Township Lahore</li>
              <li className="text-sm text-teal-300">info@smarthostelhunt.com</li>
              <li className="text-sm text-teal-300">+92 300 1234567</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-teal-700 mt-8 pt-6 text-center">
          <p className="text-xs text-teal-400">
            2026 Smart Hostel Hunt. All rights reserved. | BSIT Project (BSIT-F22-E-82)
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
