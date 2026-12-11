import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Search } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { SeoHead } from '../components/SeoHead';
import { PageEnter, Reveal, STUDIO_EASE } from '../components/MotionPrimitives';

export const FaqPage: React.FC = () => {
  const { faqs } = useStudio();
  const [searchTerm, setSearchTerm] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const activeFaqs = useMemo(() => faqs.filter((f) => f.active), [faqs]);

  const filteredFaqs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return activeFaqs;
    return activeFaqs.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [activeFaqs, searchTerm]);

  const faqSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: activeFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    }),
    [activeFaqs]
  );

  return (
    <main className="min-h-screen bg-[#0C0B0A] py-14 text-[#F5F1EA]">
      <SeoHead
        title="Barber Booking & Haircut FAQs | SRKDOST Studio"
        description="Find clear answers about booking haircut appointments, choosing fade designs, beard styling, rescheduling, and policies at SRKDOST."
        canonicalPath="/faq"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'FAQ', path: '/faq' },
        ]}
        extraSchemas={activeFaqs.length > 0 ? [faqSchema] : undefined}
      />
      <PageEnter className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF6A] uppercase">
          Help Center
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F1EA] sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 text-base text-[#A89F91]">
          Search answers about booking, haircut designs, beard services, rescheduling, and studio policies.
        </p>

        <div className="relative mt-8">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A89F91]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search questions..."
            aria-label="Search FAQ questions"
            className="w-full rounded-lg border border-[#E8DFD1]/10 bg-[#141210] py-3 pr-4 pl-10 text-sm text-[#F5F1EA] placeholder-[#A89F91] focus:border-[#D4AF6A] focus:outline-none"
          />
        </div>

        <div className="mt-8 space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-8 text-center text-sm text-[#A89F91]">
              No FAQ entries match “{searchTerm}”. Try another keyword or open the AI Barber Assistant.
            </div>
          ) : (
            filteredFaqs.map((faq, idx) => {
              const isOpen = openId === faq.id;
              return (
                <motion.div
                  key={faq.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.03, ease: STUDIO_EASE }}
                  className={`overflow-hidden rounded-xl border transition-colors ${
                    isOpen ? 'border-[#D4AF6A]/40 bg-[#161411]' : 'border-[#E8DFD1]/10 bg-[#141210]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-white/[0.02]"
                  >
                    <div>
                      <span className="block text-[11px] font-medium text-[#D4AF6A]">
                        {faq.category}
                      </span>
                      <span className="mt-0.5 block font-sans text-base font-semibold text-[#F5F1EA]">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#D4AF6A] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: STUDIO_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#E8DFD1]/10 px-6 py-4 text-sm leading-relaxed text-[#A89F91]">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </div>

        <Reveal>
          <section className="mt-12 rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-6 sm:p-8">
            <h2 className="font-display text-xl font-semibold text-[#F5F1EA]">
              Still Have a Question?
            </h2>
            <p className="mt-2 text-sm text-[#A89F91]">
              Explore our 70-style lookbook, send an enquiry directly to our team, or book your chair online.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/book"
                className="rounded-lg bg-[#D4AF6A] px-4 py-2 text-xs font-semibold text-[#0C0B0A] transition-colors hover:bg-[#E5C585]"
              >
                Book Appointment
              </Link>
              <Link
                to="/haircuts"
                className="rounded-lg border border-[#E8DFD1]/15 px-4 py-2 text-xs font-semibold text-[#F5F1EA] transition-colors hover:border-[#D4AF6A]"
              >
                Browse 70 Haircuts
              </Link>
              <Link
                to="/contact"
                className="rounded-lg border border-[#E8DFD1]/15 px-4 py-2 text-xs font-semibold text-[#F5F1EA] transition-colors hover:border-[#D4AF6A]"
              >
                Contact Studio
              </Link>
            </div>
          </section>
        </Reveal>
      </PageEnter>
    </main>
  );
};
