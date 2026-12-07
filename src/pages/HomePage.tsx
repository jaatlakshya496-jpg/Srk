import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Calendar, Clock, Scissors, Star } from 'lucide-react';
import { STUDIO_MEDIA } from '../data/haircutsCatalog';
import { useStudio } from '../context/StudioContext';
import { HaircutVisual } from '../components/HaircutVisual';

export const HomePage: React.FC = () => {
  const { haircuts, services, content, reviews } = useStudio();
  const prefersReducedMotion = useReducedMotion();

  const activeHaircuts = haircuts.filter((h) => h.active);
  const featuredDesigns = activeHaircuts.filter((h) => h.featured).slice(0, 6);
  const displayHaircuts = featuredDesigns.length > 0 ? featuredDesigns : activeHaircuts.slice(0, 6);
  const activeServices = services.filter((s) => s.active);

  const heroMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <main className="bg-[#101010] text-[#F5F5F5]">
      {/* 1. Hero Section */}
      <section className="relative flex min-h-[78vh] items-center overflow-hidden border-b border-white/10">
        <img
          src={STUDIO_MEDIA.heroStudio}
          alt="SRKDOST Barber Studio interior with leather chairs and warm brass lighting"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101010] via-[#101010]/85 to-[#101010]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-transparent to-[#101010]/40" />

        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 py-20 sm:px-6 lg:px-8">
          <motion.div {...heroMotion} className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-[#C7A46A] uppercase">
              {content.brandName || 'SRKDOST'} Barber Studio
            </p>
            <h1
              className="mt-4 font-display font-bold leading-[1.08] tracking-tight text-[#F5F5F5] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.75rem)' }}
            >
              {content.heroHeadline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D4D4D4] sm:text-lg">
              {content.heroIntro}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C7A46A] px-6 py-3.5 text-sm font-semibold text-[#101010] transition-colors duration-200 hover:bg-[#D4B47E]"
              >
                Book Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/haircuts"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#171717]/80 px-6 py-3.5 text-sm font-semibold text-[#F5F5F5] backdrop-blur-sm transition-colors duration-200 hover:border-[#C7A46A] hover:text-[#C7A46A]"
              >
                Explore 70 Haircuts
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. About SRKDOST */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto grid max-w-[1200px] items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="h-full overflow-hidden rounded-xl border border-white/10 bg-[#171717]">
              <img
                src={STUDIO_MEDIA.aboutTools}
                alt="Precision barber shears, straight razor, and grooming apothecary on dark slate"
                referrerPolicy="no-referrer"
                className="h-72 w-full object-cover lg:h-full"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
              About {content.brandName || 'SRKDOST'}
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#F5F5F5] sm:text-4xl text-balance">
              Craftsmanship, Proportion &amp; Personal Grooming
            </h2>
            {content.foundingYear && (
              <p className="mt-2 text-sm font-medium text-[#C7A46A]">
                Established {content.foundingYear}
              </p>
            )}
            <p className="mt-4 text-base leading-relaxed text-[#A7A7A7]">
              {content.aboutStory}
            </p>

            <div className="mt-8 grid gap-6 border-t border-white/10 pt-6 sm:grid-cols-2">
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#F5F5F5]">Our Mission</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A7A7A7]">
                  {content.mission}
                </p>
              </div>
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#F5F5F5]">Grooming Philosophy</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A7A7A7]">
                  {content.philosophy}
                </p>
              </div>
            </div>

            {content.milestones.length > 0 && (
              <div className="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-3">
                {content.milestones.slice(0, 3).map((m, i) => (
                  <div key={i}>
                    <p className="font-mono text-xs tabular-nums text-[#C7A46A]">{m.year}</p>
                    <p className="mt-1 text-sm font-medium text-[#F5F5F5]">{m.title}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#C7A46A] hover:text-[#D4B47E]"
              >
                Read Studio Story &amp; Milestones
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Popular Haircuts */}
      <section className="border-b border-white/10 bg-[#131313] py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
                Style Lookbook
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F5F5F5] sm:text-4xl">
                Popular Haircut Designs
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#A7A7A7]">
                Select any signature cut from our 70-design library to preview its details and reserve it directly.
              </p>
            </div>
            <Link
              to="/haircuts"
              className="inline-flex items-center gap-2 rounded-lg border border-[#C7A46A]/50 px-5 py-2.5 text-sm font-semibold text-[#C7A46A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#C7A46A] hover:text-[#101010]"
            >
              View All {activeHaircuts.length} Designs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayHaircuts.map((design) => (
              <article
                key={design.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#171717] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C7A46A]/40"
              >
                <HaircutVisual design={design} className="aspect-[4/3] w-full" />
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-[#A7A7A7]">
                    {design.category} <span aria-hidden="true">·</span> {design.maintenanceLevel} Maintenance
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-[#F5F5F5]">
                    {design.name}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#A7A7A7]">
                    {design.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs text-[#A7A7A7] truncate max-w-[55%]">
                      {design.hairType}
                    </span>
                    <Link
                      to={`/book?style=${encodeURIComponent(design.id)}`}
                      className="rounded-lg bg-[#C7A46A] px-3.5 py-2 text-xs font-semibold text-[#101010] whitespace-nowrap shrink-0 transition-colors hover:bg-[#D4B47E]"
                    >
                      Book This Style
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Our Services */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
                Studio Menu
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F5F5F5] sm:text-4xl">
                Our Grooming Services
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C7A46A] hover:text-[#D4B47E]"
            >
              View Full Service Menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {activeServices.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#171717] p-6"
              >
                <div>
                  <p className="text-xs font-medium text-[#C7A46A]">{service.category}</p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-[#F5F5F5]">
                    {service.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A7A7A7]">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <div className="text-xs text-[#A7A7A7]">
                    <p className="font-mono text-sm font-semibold tabular-nums text-[#F5F5F5]">
                      {service.priceInr != null ? `₹${service.priceInr}` : 'Price set in Admin'}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#C7A46A]" aria-hidden="true" />
                      {service.durationMinutes != null
                        ? `${service.durationMinutes} mins`
                        : 'Duration configurable'}
                    </p>
                  </div>
                  <Link
                    to={`/book?service=${encodeURIComponent(service.id)}`}
                    className="rounded-lg border border-[#C7A46A]/50 px-3.5 py-2 text-xs font-semibold text-[#C7A46A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#C7A46A] hover:text-[#101010]"
                  >
                    Book Service
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="border-b border-white/10 bg-[#131313] py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
            The SRKDOST Standard
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F5F5F5] sm:text-4xl">
            Why Guests Choose Us
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01.',
                title: 'Professional Barber Services',
                desc: 'Clean fades, balanced scissor graduation, and crisp razor beard lines tailored to your head shape.',
              },
              {
                num: '02.',
                title: 'Personalized Recommendations',
                desc: 'Preview 70 distinct haircut styles or consult the SRKDOST AI Barber Assistant before sitting in the chair.',
              },
              {
                num: '03.',
                title: 'Easy Online Appointments',
                desc: 'Pick your exact style, barber, date, and real-time open slot with instant database reservation.',
              },
              {
                num: '04.',
                title: 'Modern Grooming Experience',
                desc: 'Calm dark-studio atmosphere, sanitized tools for every guest, and unhurried attention to detail.',
              },
            ].map((item) => (
              <div
                key={item.num}
                className="rounded-xl border border-white/10 bg-[#171717] p-6"
              >
                <p className="font-mono text-sm font-medium text-[#C7A46A]">{item.num}</p>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#F5F5F5]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A7A7A7]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Customer Reviews (Genuine Only) */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
                Client Feedback
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F5F5F5] sm:text-4xl">
                Verified Customer Reviews
              </h2>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="mt-8 rounded-xl border border-white/10 bg-[#171717] p-8 text-center">
              <Scissors className="mx-auto h-7 w-7 text-[#C7A46A]" aria-hidden="true" />
              <p className="mt-3 text-base font-medium text-[#F5F5F5]">
                Verified client reviews will appear here once published.
              </p>
              <p className="mt-1 text-sm text-[#A7A7A7]">
                SRKDOST publishes only genuine customer feedback managed through our Admin Portal.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#171717] p-6"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#C7A46A]" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-4 w-4 ${idx < review.rating ? 'fill-[#C7A46A]' : 'text-white/15'}`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-[#E5E5E5]">
                      “{review.comment}”
                    </p>
                  </div>
                  <div className="mt-6 border-t border-white/10 pt-4">
                    <p className="text-sm font-semibold text-[#F5F5F5]">{review.authorName}</p>
                    {review.serviceLabel && (
                      <p className="text-xs text-[#A7A7A7]">{review.serviceLabel}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Final Booking CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-[#C7A46A]/30 bg-[#171717] p-8 sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
                Reserve Your Chair
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F5F5F5] sm:text-4xl text-balance">
                Ready for Your Next Precision Cut?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A7A7A7] sm:text-base">
                Choose from 70 curated styles, select an open time slot, and receive a live Booking ID right away.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 shrink-0">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C7A46A] px-7 py-4 text-sm font-semibold text-[#101010] transition-colors hover:bg-[#D4B47E]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                Book Your Appointment
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
