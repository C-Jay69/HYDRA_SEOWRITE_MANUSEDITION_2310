import React from 'react';
import { Link } from 'react-router-dom';

function BrandedHeader() {
  return (
    <header className="bg-gradient-to-r from-brand-blue via-brand-magenta to-brand-cyan shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <Link to="/" className="flex items-center space-x-3 group">
            <img 
              src="/assets/logo.jpg" 
              alt="HYDRASKRIPT Logo" 
              className="h-12 w-auto rounded-lg shadow-md group-hover:shadow-xl transition-shadow duration-300"
            />
            <div className="hidden md:block">
              <h1 className="text-2xl font-bold text-white tracking-wide">
                HYDRASKRIPT
              </h1>
              <p className="text-xs text-brand-silver">
                AI-Powered Book Creation Platform
              </p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden lg:flex items-center space-x-6">
            <Link 
              to="/projects" 
              className="text-white hover:text-brand-lime transition-colors duration-200 font-medium"
            >
              My Projects
            </Link>
            <Link 
              to="/audiobook" 
              className="text-white hover:text-brand-amber transition-colors duration-200 font-medium"
            >
              Audiobooks
            </Link>
            <Link 
              to="/style-learning" 
              className="text-white hover:text-brand-lime transition-colors duration-200 font-medium"
            >
              Style Learning
            </Link>
            <Link 
              to="/pricing" 
              className="text-white hover:text-brand-amber transition-colors duration-200 font-medium"
            >
              Pricing
            </Link>
          </nav>

          {/* CTA Button */}
          <div className="flex items-center space-x-4">
            <Link 
              to="/create" 
              className="bg-brand-amber hover:bg-yellow-500 text-gray-900 font-bold px-6 py-2 rounded-lg shadow-md hover:shadow-xl transition-all duration-200"
            >
              Create Book
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export default BrandedHeader;

