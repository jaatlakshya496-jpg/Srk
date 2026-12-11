import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { STUDIO_MEDIA } from '../data/haircutsCatalog';
import { useStudio } from '../context/StudioContext';
import { SeoHead } from '../components/SeoHead';
import { PageEnter, Reveal, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';

export const AboutPage: React.FC = () => {
  const { content } = useStudio();

  return (
    <main className="min-h-screen bg-[#0C0B0A] py-14 text-[#F5F1EA]">
      <SeoHead
        title="About SRKDOST Barber Studio — Craft & Philosophy"
        description="Discover the grooming philosophy, barber craftsmanship, and story behind SRKDOST Barber Studio's 70-style lookbook and online booking."
        canonicalPath="/about"
        breadcrumbs={[
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ]}
      />
      <PageEnter className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF6A] uppercase">
              Studio Heritage
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F1EA] sm:text-5xl text-balance">
              About {content.brandName || 'SRKDOST'} Barber Studio
            </h1>
            {content.foundingYear ? (
              <p className="mt-3 text-sm font-medium text-[#D4AF6A]">
                Verified Founding Year: {content.foundingYear}
              </p>
            ) : (
              <p className="mt-3 text-xs text-[#A89F91]">
                Founding year is hidden until verified by the owner in the Admin Portal.
              </p>
            )}
            <p className="mt-6 text-base leading-relaxed text-[#D8D0C4]">
              {content.aboutStory}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/book"
                className="group inline-flex items-center gap-2 rounded-lg bg-[#D4AF6A] px-5 py-3 text-sm font-semibold text-[#0C0B0A] transition-all hover:-translate-y-0.5 hover:bg-[#E5C585]"
              >
                Book Appointment
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <Link
                to="/haircuts"
                className="inline-flex items-center gap-2 rounded-lg border border-[#E8DFD1]/15 px-5 py-3 text-sm font-semibold text-[#F5F1EA] transition-all hover:-translate-y-0.5 hover:border-[#D4AF6A]"
              >
                Explore 70 Styles
              </Link>
            </div>
          </div>

          <Reveal delay={0.08} className="lg:col-span-6">
            <div className="group h-full overflow-hidden rounded-2xl border border-[#E8DFD1]/10 bg-[#141210]">
              <picture>
                <source srcSet={STUDIO_MEDIA.aboutTools.replace(/\.jpg$/i, '.webp')} type="image/webp" />
                <img
                  src={STUDIO_MEDIA.aboutTools}
                  alt="SRKDOST Barber Studio precision haircut shears, combs, and grooming tools"
                  width={1200}
                  height={896}
                  sizes="(max-width: 1024px) 100vw, 580px"
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-80 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] lg:h-full"
                />
              </picture>
            </div>
          </Reveal>
        </div>

        {/* Mission, Vision, Philosophy */}
        <StaggerGrid className="mt-16 grid gap-6 border-t border-[#E8DFD1]/10 pt-12 md:grid-cols-3">
          <StaggerItem className="h-full">
            <div className="studio-card-hover h-full rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
              <p className="font-mono text-xs text-[#D4AF6A]">01. Mission</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F1EA]">Our Mission</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A89F91]">{content.mission}</p>
            </div>
          </StaggerItem>
          <StaggerItem className="h-full">
            <div className="studio-card-hover h-full rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
              <p className="font-mono text-xs text-[#D4AF6A]">02. Vision</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F1EA]">Our Vision</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A89F91]">{content.vision}</p>
            </div>
          </StaggerItem>
          <StaggerItem className="h-full">
            <div className="studio-card-hover h-full rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
              <p className="font-mono text-xs text-[#D4AF6A]">03. Craft</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F1EA]">
                Grooming Philosophy
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A89F91]">{content.philosophy}</p>
            </div>
          </StaggerItem>
        </StaggerGrid>

        {/* Milestones */}
        <section className="mt-16 border-t border-[#E8DFD1]/10 pt-12">
          <Reveal>
            <h2 className="font-display text-3xl font-semibold text-[#F5F1EA]">
              Studio Journey &amp; Milestones
            </h2>
          </Reveal>
          {content.milestones.length === 0 ? (
            <Reveal delay={0.06} className="mt-6 rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
              <p className="text-sm text-[#A89F91]">
                No verified studio milestones have been published yet. The studio owner can add authentic journey milestones directly from the Admin Portal under Content Management.
              </p>
            </Reveal>
          ) : (
            <StaggerGrid className="mt-8 grid gap-6 md:grid-cols-3">
              {content.milestones.map((m, idx) => (
                <StaggerItem key={idx} className="h-full">
                  <div className="studio-card-hover h-full rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
                    <p className="font-mono text-sm font-semibold text-[#D4AF6A]">{m.year}</p>
                    <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F1EA]">
                      {m.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A89F91]">{m.detail}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </section>

        {/* Team Section (only when provided) */}
        {content.teamMembers.length > 0 && (
          <section className="mt-16 border-t border-[#E8DFD1]/10 pt-12">
            <Reveal>
              <h2 className="font-display text-3xl font-semibold text-[#F5F1EA]">
                Meet the Barbers
              </h2>
            </Reveal>
            <StaggerGrid className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {content.teamMembers.map((member, idx) => (
                <StaggerItem key={idx} className="h-full">
                  <div className="studio-card-hover h-full rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-6">
                    <p className="text-xs font-medium text-[#D4AF6A]">{member.role}</p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-[#F5F1EA]">
                      {member.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#A89F91]">{member.specialty}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}
      </PageEnter>
    </main>
  );
};
