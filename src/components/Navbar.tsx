import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

const NAV_ITEMS = [
  { label: 'Haircuts', to: '/haircuts' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const { content } = useStudio();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#101010]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-wider text-[#F5F5F5] whitespace-nowrap shrink-0 transition-colors hover:text-[#C7A46A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A46A]"
        >
          {content.brandName || 'SRKDOST'}
        </Link>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors duration-200 ${
                  isActive
                    ? 'border-[#C7A46A] text-[#F5F5F5]'
                    : 'border-transparent text-[#A7A7A7] hover:border-[#C7A46A]/50 hover:text-[#F5F5F5]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/book"
            className="inline-flex items-center justify-center rounded-lg bg-[#C7A46A] px-4 py-2 text-xs sm:text-sm font-semibold text-[#101010] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#D4B47E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A46A]"
          >
            Book Now
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-[#F5F5F5] md:hidden hover:border-[#C7A46A]/50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-white/10 bg-[#141414] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <NavLink
              to="/"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-white/10 text-[#C7A46A]' : 'text-[#F5F5F5] hover:bg-white/5'
                }`
              }
            >
              Home
            </NavLink>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-white/10 text-[#C7A46A]' : 'text-[#F5F5F5] hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
