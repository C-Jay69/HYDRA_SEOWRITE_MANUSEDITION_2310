import React from 'react';
import { Link } from 'react-router-dom';

function BrandedFooter() {
  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <img 
                src="/assets/logo.jpg" 
                alt="HYDRASKRIPT Logo" 
                className="h-10 w-auto rounded-lg"
              />
              <h3 className="text-xl font-bold bg-gradient-to-r from-brand-blue to-brand-cyan bg-clip-text text-transparent">
                HYDRASKRIPT
              </h3>
            </div>
            <p className="text-gray-400 mb-4 max-w-md">
              The ultimate AI-powered book creation platform. Generate books, audiobooks, and master any writing style with cutting-edge AI technology.
            </p>
            <div className="flex space-x-4">
              <div className="w-3 h-3 rounded-full bg-brand-blue"></div>
              <div className="w-3 h-3 rounded-full bg-brand-amber"></div>
              <div className="w-3 h-3 rounded-full bg-brand-lime"></div>
              <div className="w-3 h-3 rounded-full bg-brand-magenta"></div>
              <div className="w-3 h-3 rounded-full bg-brand-cyan"></div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold mb-4 text-brand-amber">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/projects" className="text-gray-400 hover:text-brand-cyan transition-colors">
                  My Projects
                </Link>
              </li>
              <li>
                <Link to="/audiobook" className="text-gray-400 hover:text-brand-cyan transition-colors">
                  Audiobook Generator
                </Link>
              </li>
              <li>
                <Link to="/style-learning" className="text-gray-400 hover:text-brand-cyan transition-colors">
                  Style Learning
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-gray-400 hover:text-brand-cyan transition-colors">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-bold mb-4 text-brand-lime">Features</h4>
            <ul className="space-y-2 text-gray-400">
              <li className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-brand-blue rounded-full"></span>
                <span>AI Book Generation</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-brand-amber rounded-full"></span>
                <span>Image Integration</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-brand-lime rounded-full"></span>
                <span>Audiobook Creation</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-brand-magenta rounded-full"></span>
                <span>Style Learning</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-brand-cyan rounded-full"></span>
                <span>Multi-format Export</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">
            © 2025 HYDRASKRIPT. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/privacy" className="text-gray-400 hover:text-brand-cyan text-sm transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-gray-400 hover:text-brand-cyan text-sm transition-colors">
              Terms of Service
            </Link>
            <Link to="/contact" className="text-gray-400 hover:text-brand-cyan text-sm transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default BrandedFooter;

