import React from 'react'
import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-blue-400 text-sm font-semibold uppercase tracking-wider mb-4">The Future of Internships</p>
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Bridge the gap between <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Potential</span> and <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Impact</span>.
              </h1>
              <p className="text-lg opacity-90 mb-8">
                NextIntern curates elite opportunities for ambitious students while providing companies with the world's most capable emerging talent.
              </p>
              <div className="flex gap-4">
                <Link to="/login" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition inline-flex items-center gap-2">
                  Student Login <span>→</span>
                </Link>
                <Link to="/login" className="bg-white hover:bg-gray-100 text-blue-600 px-8 py-3 rounded-lg font-semibold transition" >
                  Company Login
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
                <div className="space-y-4">
                  {[
                    { icon: '✓', text: 'Verified Excellence', desc: '500+ top-tier companies' },
                    { icon: '✓', text: 'AI-powered Matching', desc: 'Based on skills & culture fit' },
                    { icon: '✓', text: 'Interactive Portfolio', desc: 'Showcase real-world impact' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex gap-3">
                      <div className="text-green-400 text-xl">{item.icon}</div>
                      <div>
                        <p className="font-semibold">{item.text}</p>
                        <p className="text-sm opacity-75">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ecosystem Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <h2 className="text-4xl font-bold text-center mb-4">Ecosystem of Growth</h2>
        <p className="text-center text-gray-600 mb-16 text-lg max-w-2xl mx-auto">
          We've reimagined the internship lifecycle with precision and fluid interaction.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* For Students */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-200">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xl mb-6">👤</div>
            <h3 className="text-2xl font-bold mb-4">For Visionary Students</h3>
            <ul className="space-y-3 mb-8">
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold mt-1">●</span>
                <span className="text-gray-700">AI-powered matching based on skills, culture fit, and career goals</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold mt-1">●</span>
                <span className="text-gray-700">Direct mentorship channels with industry leaders</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold mt-1">●</span>
                <span className="text-gray-700">Interactive portfolio builder that showcases real-world impact</span>
              </li>
            </ul>
            <Link to="/register" className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition">
              Start Application
            </Link>
          </div>

          {/* For Companies */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-200">
            <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center text-white text-xl mb-6">🏢</div>
            <h3 className="text-2xl font-bold mb-4">For Leading Organizations</h3>
            <ul className="space-y-3 mb-8">
              <li className="flex items-start gap-3">
                <span className="text-purple-600 font-bold mt-1">●</span>
                <span className="text-gray-700">Streamline your talent acquisition with advanced analytics</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-purple-600 font-bold mt-1">●</span>
                <span className="text-gray-700">Pre-vetted candidate pool with transparent assessments</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-purple-600 font-bold mt-1">●</span>
                <span className="text-gray-700">Talent Heatmap & Automated Writing for better matches</span>
              </li>
            </ul>
            <Link to="/register" className="inline-block bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-semibold transition">
              Build Your Pipeline
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-400">92%</div>
              <p className="mt-2 text-gray-300">Placement success rate for verified candidates</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-400">500+</div>
              <p className="mt-2 text-gray-300">Partner companies hiring on NextIntern</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-pink-400">40K+</div>
              <p className="mt-2 text-gray-300">Internships offered this year</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-400">40%</div>
              <p className="mt-2 text-gray-300">Faster hiring with kinetic engine</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h2 className="text-4xl font-bold mb-4">Ready to define your next chapter?</h2>
        <p className="text-lg text-gray-600 mb-8">Whether you're seeking your breakthrough role or building next-gen teams.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link to="/register" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition">
            Create Student Profile
          </Link>
          <Link to="/register" className="border-2 border-gray-300 hover:border-blue-600 text-gray-900 px-8 py-3 rounded-lg font-semibold transition">
            Register as Organization
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-5 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-blue-600">Internships</a></li>
                <li><a href="#" className="hover:text-blue-600">Companies</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-blue-600">About Us</a></li>
                <li><a href="#" className="hover:text-blue-600">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Learning Path</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-blue-600">For Students</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Pricing</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-blue-600">For Enterprise</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Social</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-blue-600">LinkedIn</a></li>
                <li><a href="#" className="hover:text-blue-600">Twitter</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-8 flex justify-between items-center">
            <p className="text-gray-600 text-sm">© 2024 NextIntern. All rights reserved.</p>
            <div className="flex gap-6 text-sm text-gray-600">
              <a href="#" className="hover:text-blue-600">Privacy Policy</a>
              <a href="#" className="hover:text-blue-600">Terms of Service</a>
              <a href="#" className="hover:text-blue-600">Cookie Settings</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
