import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { STUDIO_MEDIA } from '../data/haircutsCatalog';
import { useStudio } from '../context/StudioContext';

export const AboutPage: React.FC = () => {
  const { content } = useStudio();

  return (
    <main className="min-h-screen bg-[#101010] py-14 text-[#F5F5F5]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
              Studio Heritage
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F5F5] sm:text-5xl text-balance">
              About {content.brandName || 'SRKDOST'} Barber Studio
            </h1>
            {content.foundingYear ? (
              <p className="mt-3 text-sm font-medium text-[#C7A46A]">
                Verified Founding Year: {content.foundingYear}
              </p>
            ) : (
              <p className="mt-3 text-xs text-[#A7A7A7]">
                Founding year is hidden until verified by the owner in the Admin Portal.
              </p>
            )}
            <p className="mt-6 text-base leading-relaxed text-[#D4D4D4]">
              {content.aboutStory}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C7A46A] px-5 py-3 text-sm font-semibold text-[#101010] hover:bg-[#D4B47E]"
              >
                Book Appointment
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/haircuts"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-[#F5F5F5] hover:border-[#C7A46A]"
              >
                Explore 70 Styles
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-2xl border border-white/10 bg-[#171717]">
              <img
                src={STUDIO_MEDIA.aboutTools}
                alt="SRKDOST Barber Studio precision tools"
                referrerPolicy="no-referrer"
                className="h-80 w-full object-cover lg:h-full"
              />
            </div>
          </div>
        </div>

        {/* Mission, Vision, Philosophy */}
        <section className="mt-16 grid gap-6 border-t border-white/10 pt-12 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#171717] p-6">
            <p className="font-mono text-xs text-[#C7A46A]">01. Mission</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F5F5]">Our Mission</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A7A7A7]">{content.mission}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#171717] p-6">
            <p className="font-mono text-xs text-[#C7A46A]">02. Vision</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F5F5]">Our Vision</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A7A7A7]">{content.vision}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#171717] p-6">
            <p className="font-mono text-xs text-[#C7A46A]">03. Craft</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F5F5]">
              Grooming Philosophy
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A7A7A7]">{content.philosophy}</p>
          </div>
        </section>

        {/* Milestones */}
        <section className="mt-16 border-t border-white/10 pt-12">
          <h2 className="font-display text-3xl font-semibold text-[#F5F5F5]">
            Studio Journey &amp; Milestones
          </h2>
          {content.milestones.length === 0 ? (
            <div className="mt-6 rounded-xl border border-white/10 bg-[#171717] p-6">
              <p className="text-sm text-[#A7A7A7]">
                No verified studio milestones have been published yet. The studio owner can add authentic journey milestones directly from the Admin Portal under Content Management.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {content.milestones.map((m, idx) => (
                <div key={idx} className="rounded-xl border border-white/10 bg-[#171717] p-6">
                  <p className="font-mono text-sm font-semibold text-[#C7A46A]">{m.year}</p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F5F5]">
                    {m.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A7A7A7]">{m.detail}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Team Section (only when provided) */}
        {content.teamMembers.length > 0 && (
          <section className="mt-16 border-t border-white/10 pt-12">
            <h2 className="font-display text-3xl font-semibold text-[#F5F5F5]">
              Meet the Barbers
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {content.teamMembers.map((member, idx) => (
                <div key={idx} className="rounded-xl border border-white/10 bg-[#171717] p-6">
                  <p className="text-xs font-medium text-[#C7A46A]">{member.role}</p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-[#F5F5F5]">
                    {member.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#A7A7A7]">{member.specialty}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
