import React from 'react';
import { Link } from 'react-router-dom';
import { useStudio } from '../context/StudioContext';
import { Reveal } from './MotionPrimitives';

export const Footer: React.FC = () => {
  const { content } = useStudio();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E8DFD1]/10 bg-[#080706] text-[#A89F91]">
      <Reveal y={14} className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              to="/"
              className="font-display text-2xl font-bold tracking-[0.12em] text-[#F5F1EA] hover:text-[#D4AF6A] transition-colors"
            >
              {content.brandName || 'SRKDOST'}
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A89F91]">
              {content.tagline || 'Precision Haircuts & Masculine Grooming'}. Explore 70 curated haircut designs and reserve your chair online.
            </p>
          </div>

          <div>
            <h2 className="font-sans text-xs font-semibold tracking-wider text-[#D4AF6A] uppercase">
              Studio
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/haircuts" className="inline-block hover:translate-x-0.5 hover:text-[#D4AF6A] transition-all">
                  70 Haircut Designs
                </Link>
              </li>
              <li>
                <Link to="/services" className="inline-block hover:translate-x-0.5 hover:text-[#D4AF6A] transition-all">
                  Services &amp; Pricing
                </Link>
              </li>
              <li>
                <Link to="/book" className="inline-block hover:translate-x-0.5 hover:text-[#D4AF6A] transition-all">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link to="/about" className="inline-block hover:translate-x-0.5 hover:text-[#D4AF6A] transition-all">
                  About SRKDOST
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-sans text-xs font-semibold tracking-wider text-[#D4AF6A] uppercase">
              Support &amp; Info
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/faq" className="inline-block hover:translate-x-0.5 hover:text-[#D4AF6A] transition-all">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="inline-block hover:translate-x-0.5 hover:text-[#D4AF6A] transition-all">
                  Contact Studio
                </Link>
              </li>
              <li>
                <Link to="/admin" rel="nofollow" className="inline-block hover:translate-x-0.5 hover:text-[#D4AF6A] transition-all">
                  Admin Portal
                </Link>
              </li>
              {content.openingHoursDisplay && (
                <li className="pt-1 text-xs text-[#A89F91]">
                  Hours: {content.openingHoursDisplay}
                </li>
              )}
              {content.address && (
                <li className="text-xs text-[#A89F91]">{content.address}</li>
              )}
              {content.email && (
                <li className="text-xs text-[#A89F91]">{content.email}</li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#E8DFD1]/10 pt-6 text-xs sm:flex-row sm:items-center">
          <p>
            © {currentYear} {content.brandName || 'SRKDOST'} Barber Studio. All rights reserved.
          </p>
          <p className="text-[#A89F91]">
            Need a quick answer? Tap the WhatsApp icon or open the AI Barber Assistant.
          </p>
        </div>
      </Reveal>
    </footer>
  );
};
