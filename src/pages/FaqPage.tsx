import React, { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export const FaqPage: React.FC = () => {
  const { faqs } = useStudio();
  const [searchTerm, setSearchTerm] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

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

  return (
    <main className="min-h-screen bg-[#101010] py-14 text-[#F5F5F5]">
      <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
          Help Center
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F5F5] sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 text-base text-[#A7A7A7]">
          Search answers about booking, haircut designs, beard services, rescheduling, and studio policies.
        </p>

        <div className="relative mt-8">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A7A7A7]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search questions..."
            aria-label="Search FAQ questions"
            className="w-full rounded-lg border border-white/10 bg-[#171717] py-3 pr-4 pl-10 text-sm text-[#F5F5F5] placeholder-[#A7A7A7] focus:border-[#C7A46A] focus:outline-none"
          />
        </div>

        <div className="mt-8 space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#171717] p-8 text-center text-sm text-[#A7A7A7]">
              No FAQ entries match “{searchTerm}”. Try another keyword or open the AI Barber Assistant.
            </div>
          ) : (
            filteredFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#171717]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-white/[0.02]"
                  >
                    <div>
                      <span className="block text-[11px] font-medium text-[#C7A46A]">
                        {faq.category}
                      </span>
                      <span className="mt-0.5 block font-sans text-base font-semibold text-[#F5F5F5]">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#C7A46A] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/10 px-6 py-4 text-sm leading-relaxed text-[#A7A7A7]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
};
