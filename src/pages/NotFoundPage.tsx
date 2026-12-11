import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Scissors } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { PageEnter } from '../components/MotionPrimitives';

export const NotFoundPage: React.FC = () => {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#0C0B0A] px-4 py-20 text-[#F5F1EA]">
      <SeoHead
        title="Page Not Found (404) | SRKDOST Barber Studio"
        description="The page you requested could not be found on SRKDOST Barber Studio. Explore our 70 haircut designs, grooming services, or book online."
        canonicalPath="/404"
        noindex
      />
      <PageEnter className="mx-auto max-w-lg rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-8 text-center sm:p-10">
        <Scissors className="mx-auto h-9 w-9 text-[#D4AF6A]" aria-hidden="true" />
        <p className="mt-4 font-mono text-xs font-semibold tracking-[0.2em] text-[#D4AF6A] uppercase">
          Error 404
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F1EA] sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#A89F91]">
          The link you followed may have moved or no longer exists. Browse our 70 signature haircut designs, check grooming services, or reserve a chair directly.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 py-2.5 text-sm font-semibold text-[#0C0B0A] transition-colors hover:bg-[#E5C585]"
          >
            Back to Home
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <Link
            to="/haircuts"
            className="rounded-lg border border-[#E8DFD1]/15 px-5 py-2.5 text-sm font-semibold text-[#F5F1EA] transition-colors hover:border-[#D4AF6A]"
          >
            70 Haircut Designs
          </Link>
          <Link
            to="/book"
            className="rounded-lg border border-[#E8DFD1]/15 px-5 py-2.5 text-sm font-semibold text-[#F5F1EA] transition-colors hover:border-[#D4AF6A]"
          >
            Book Appointment
          </Link>
        </div>
      </PageEnter>
    </main>
  );
};
