import React from 'react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext';

export const Footer: React.FC = () => {
  const { content } = useStudio();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#0B0B0B] text-[#A7A7A7]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              to="/"
              className="font-display text-2xl font-bold tracking-wider text-[#F5F5F5]"
            >
              {content.brandName || 'SRKDOST'}
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A7A7A7]">
              {content.tagline || 'Precision Haircuts & Masculine Grooming'}. Explore 70 curated haircut designs and reserve your chair online.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold tracking-wider text-[#F5F5F5] uppercase">
              Studio
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/haircuts" className="hover:text-[#C7A46A] transition-colors">
                  70 Haircut Designs
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#C7A46A] transition-colors">
                  Services &amp; Pricing
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-[#C7A46A] transition-colors">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#C7A46A] transition-colors">
                  About SRKDOST
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold tracking-wider text-[#F5F5F5] uppercase">
              Support &amp; Info
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/faq" className="hover:text-[#C7A46A] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C7A46A] transition-colors">
                  Contact Studio
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#C7A46A] transition-colors">
                  Admin Portal
                </Link>
              </li>
              {content.openingHoursDisplay && (
                <li className="pt-1 text-xs text-[#A7A7A7]">
                  Hours: {content.openingHoursDisplay}
                </li>
              )}
              {content.address && (
                <li className="text-xs text-[#A7A7A7]">{content.address}</li>
              )}
              {content.email && (
                <li className="text-xs text-[#A7A7A7]">{content.email}</li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs sm:flex-row sm:items-center">
          <p>
            © {currentYear} {content.brandName || 'SRKDOST'} Barber Studio. All rights reserved.
          </p>
          <p className="text-[#A7A7A7]">
            Need a quick answer? Tap the WhatsApp icon or open the AI Barber Assistant.
          </p>
        </div>
      </div>
    </footer>
  );
};
