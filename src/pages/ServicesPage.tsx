import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Clock } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { SeoHead } from '../components/SeoHead';
import { PageEnter, Reveal, STUDIO_EASE } from '../components/MotionPrimitives';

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
  const prefersReducedMotion = useReducedMotion();

  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);
  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return activeServices;
    return activeServices.filter((s) => s.category === selectedCategory);
  }, [activeServices, selectedCategory]);

  const serviceListSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'SRKDOST Barber Studio Grooming Services',
      itemListElement: activeServices.map((service, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Service',
          name: service.name,
          description: service.description,
          serviceType: service.category,
          provider: {
            '@type': 'BarberShop',
            name: 'SRKDOST Barber Studio',
          },
          ...(service.priceInr != null
            ? {
                offers: {
                  '@type': 'Offer',
                  price: String(service.priceInr),
                  priceCurrency: 'INR',
                },
              }
            : {}),
        },
      })),
    }),
    [activeServices]
  );

  return (
    <main className="min-h-screen bg-[#0C0B0A] py-14 text-[#F5F1EA]">
      <SeoHead
        title="Barber Services, Fades & Beard Grooming | SRKDOST"
        description="Explore precision men's haircuts, straight-razor beard sculpting, hot towel rituals, and transparent INR service pricing at SRKDOST."
        canonicalPath="/services"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
        ]}
        extraSchemas={[serviceListSchema]}
      />
      <PageEnter className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF6A] uppercase">
            Grooming Menu
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F1EA] sm:text-5xl">
            Barber Shop Services
          </h1>
          <p className="mt-3 text-base text-[#A89F91]">
            Precision haircuts, straight-razor beard sculpting, styling, and grooming rituals. All INR pricing and session durations are managed directly by the studio owner.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2 border-b border-[#E8DFD1]/10 pb-6">
          {SERVICE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`relative rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#0C0B0A]'
                    : 'border border-[#E8DFD1]/10 bg-[#141210] text-[#A89F91] hover:text-[#F5F1EA]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="service-category-active"
                    transition={{ duration: 0.22, ease: STUDIO_EASE }}
                    className="absolute inset-0 rounded-lg bg-[#D4AF6A]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-10 text-center">
            <p className="font-display text-xl font-semibold text-[#F5F1EA]">
              No active services in “{selectedCategory}”
            </p>
            <p className="mt-2 text-sm text-[#A89F91]">
              Switch back to view all available grooming services.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="mt-5 rounded-lg bg-[#D4AF6A] px-5 py-2.5 text-xs font-semibold text-[#0C0B0A] hover:bg-[#E5C585]"
            >
              Show All Services
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {filtered.map((service, idx) => (
              <motion.article
                key={service.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.04, ease: STUDIO_EASE }}
                className="studio-card-hover flex flex-col justify-between rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6 sm:p-7"
              >
                <div>
                  <p className="text-xs font-medium text-[#D4AF6A]">{service.category}</p>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#F5F1EA]">
                    {service.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#A89F91]">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8DFD1]/10 pt-5">
                  <div className="flex items-center gap-6">
                    <div>
                      <span className="block text-[11px] text-[#A89F91]">Price (INR)</span>
                      <span className="font-mono text-base font-semibold tabular-nums text-[#F5F1EA]">
                        {service.priceInr != null ? `₹${service.priceInr}` : 'Set in Admin'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-[#A89F91]">Duration</span>
                      <span className="inline-flex items-center gap-1.5 font-mono text-sm tabular-nums text-[#F5F1EA]">
                        <Clock className="h-3.5 w-3.5 text-[#D4AF6A]" aria-hidden="true" />
                        {service.durationMinutes != null ? `${service.durationMinutes} mins` : 'Configurable'}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/book?service=${encodeURIComponent(service.id)}`}
                    className="group inline-flex items-center gap-2 rounded-lg bg-[#D4AF6A] px-4 py-2.5 text-xs font-semibold text-[#0C0B0A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E5C585]"
                  >
                    Book Service
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Grooming & Service Preparation Guide */}
        <Reveal>
          <section className="mt-16 rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-7 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF6A] uppercase">
                  Grooming Guide
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F1EA] sm:text-3xl">
                  Choosing the Right Haircut &amp; Beard Service
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#A89F91]">
                  Every appointment at SRKDOST begins with a quick consultation around hair density, crown growth direction, and fade height—whether you prefer a sharp skin fade, a classic scissor taper, or a matched beard sculpt and hot towel finish.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                <Link
                  to="/haircuts"
                  className="rounded-lg border border-[#D4AF6A]/45 px-4 py-2.5 text-xs font-semibold text-[#D4AF6A] transition-colors hover:bg-[#D4AF6A] hover:text-[#0C0B0A]"
                >
                  Explore 70 Haircut Designs
                </Link>
                <Link
                  to="/faq"
                  className="rounded-lg border border-[#E8DFD1]/15 px-4 py-2.5 text-xs font-semibold text-[#F5F1EA] transition-colors hover:border-[#D4AF6A]"
                >
                  Read Booking FAQs
                </Link>
              </div>
            </div>
          </section>
        </Reveal>
      </PageEnter>
    </main>
  );
};
