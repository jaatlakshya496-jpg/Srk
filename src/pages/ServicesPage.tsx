import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

const SERVICE_CATEGORIES = [
  'All',
  'Haircut',
  'Beard Styling',
  'Hair & Beard Combo',
  'Hair Styling',
  'Grooming',
] as const;

export const ServicesPage: React.FC = () => {
  const { services } = useStudio();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);
  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return activeServices;
    return activeServices.filter((s) => s.category === selectedCategory);
  }, [activeServices, selectedCategory]);

  return (
    <main className="min-h-screen bg-[#101010] py-14 text-[#F5F5F5]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
            Grooming Menu
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F5F5] sm:text-5xl">
            Barber Shop Services
          </h1>
          <p className="mt-3 text-base text-[#A7A7A7]">
            Precision haircuts, straight-razor beard sculpting, styling, and grooming rituals. All INR pricing and session durations are managed directly by the studio owner.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-6">
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#C7A46A] text-[#101010]'
                  : 'border border-white/10 bg-[#171717] text-[#A7A7A7] hover:text-[#F5F5F5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {filtered.map((service) => (
            <article
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#171717] p-6 sm:p-7"
            >
              <div>
                <p className="text-xs font-medium text-[#C7A46A]">{service.category}</p>
                <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#F5F5F5]">
                  {service.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#A7A7A7]">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex items-center gap-6">
                  <div>
                    <span className="block text-[11px] text-[#A7A7A7]">Price (INR)</span>
                    <span className="font-mono text-base font-semibold tabular-nums text-[#F5F5F5]">
                      {service.priceInr != null ? `₹${service.priceInr}` : 'Set in Admin'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#A7A7A7]">Duration</span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-sm tabular-nums text-[#F5F5F5]">
                      <Clock className="h-3.5 w-3.5 text-[#C7A46A]" aria-hidden="true" />
                      {service.durationMinutes != null ? `${service.durationMinutes} mins` : 'Configurable'}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/book?service=${encodeURIComponent(service.id)}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#C7A46A] px-4 py-2.5 text-xs font-semibold text-[#101010] whitespace-nowrap shrink-0 hover:bg-[#D4B47E]"
                >
                  Book Service
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
};
