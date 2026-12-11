import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { HAIRCUT_FILTER_GROUPS } from '../data/haircutsCatalog';
import { useStudio } from '../context/StudioContext';
import { HaircutDesign, MaintenanceLevel } from '../types/studio';
import { HaircutVisual } from '../components/HaircutVisual';
import { SeoHead } from '../components/SeoHead';
import { PageEnter, Reveal, STUDIO_EASE } from '../components/MotionPrimitives';

const PAGE_SIZE = 12;

function toHaircutSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const HaircutsPage: React.FC = () => {
  const { haircuts } = useStudio();
  const prefersReducedMotion = useReducedMotion();
  const { styleId } = useParams<{ styleId?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialQuery = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [maintenanceFilter, setMaintenanceFilter] = useState<'ALL' | MaintenanceLevel>('ALL');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeDesign, setActiveDesign] = useState<HaircutDesign | null>(null);

  const activeHaircuts = useMemo(() => haircuts.filter((h) => h.active), [haircuts]);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) {
      setSearchQuery(qParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const requestedId = styleId || searchParams.get('style') || '';
    if (!requestedId) {
      setActiveDesign(null);
      return;
    }
    const matched = activeHaircuts.find(
      (h) => toHaircutSlug(h.name) === requestedId || h.id === requestedId
    );
    setActiveDesign(matched ?? null);
  }, [styleId, searchParams, activeHaircuts]);

  const openDesignDetails = (design: HaircutDesign) => {
    setActiveDesign(design);
    navigate(`/haircuts/${encodeURIComponent(toHaircutSlug(design.name))}`);
  };

  const closeDesignDetails = () => {
    setActiveDesign(null);
    if (styleId || searchParams.get('style')) {
      navigate('/haircuts');
    }
  };

  useEffect(() => {
    if (!activeDesign) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDesignDetails();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeHaircuts.filter((design) => {
      if (selectedCategory !== 'ALL' && design.category !== selectedCategory) return false;
      if (maintenanceFilter !== 'ALL' && design.maintenanceLevel !== maintenanceFilter) return false;
      if (!q) return true;
      return (
        design.name.toLowerCase().includes(q) ||
        design.category.toLowerCase().includes(q) ||
        design.hairType.toLowerCase().includes(q) ||
        design.description.toLowerCase().includes(q)
      );
    });
  }, [activeHaircuts, searchQuery, selectedCategory, maintenanceFilter]);

  const visibleDesigns = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setVisibleCount(PAGE_SIZE);
  };

  const seoTitle = activeDesign
    ? `${activeDesign.name} — ${activeDesign.category} | SRKDOST`
    : `70 Men's Haircut Designs & Fade Gallery | SRKDOST`;
  const seoDescription = activeDesign
    ? `${activeDesign.name} (${activeDesign.category}) suited for ${activeDesign.hairType} hair with ${activeDesign.maintenanceLevel.toLowerCase()} maintenance. ${activeDesign.description}`.slice(
        0,
        158
      )
    : `Browse 70 men's haircut designs across low fades, mid fades, skin fades, taper fades, classic cuts, and beard combinations at SRKDOST.`;
  const canonicalPath = activeDesign
    ? `/haircuts/${encodeURIComponent(toHaircutSlug(activeDesign.name))}`
    : '/haircuts';

  const collectionSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: activeDesign ? `${activeDesign.name} Haircut Design` : 'SRKDOST 70 Men’s Haircut Designs',
      description: seoDescription,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: activeHaircuts.length,
        itemListElement: activeHaircuts.slice(0, 12).map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          url: `${window.location.origin}/haircuts/${encodeURIComponent(toHaircutSlug(item.name))}`,
        })),
      },
    }),
    [activeDesign, seoDescription, activeHaircuts]
  );

  return (
    <main className="min-h-screen bg-[#0C0B0A] py-14 text-[#F5F1EA]">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonicalPath={canonicalPath}
        ogImagePath={activeDesign?.imageUrl || '/og-studio.jpg'}
        ogImageAlt={
          activeDesign
            ? `${activeDesign.name} men's haircut design at SRKDOST Barber Studio`
            : 'SRKDOST Barber Studio 70 haircut designs lookbook'
        }
        breadcrumbs={
          activeDesign
            ? [
                { name: 'Home', path: '/' },
                { name: 'Haircuts', path: '/haircuts' },
                { name: activeDesign.name, path: canonicalPath },
              ]
            : [
                { name: 'Home', path: '/' },
                { name: 'Haircuts', path: '/haircuts' },
              ]
        }
        extraSchemas={[collectionSchema]}
      />

      <PageEnter className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF6A] uppercase">
            SRKDOST Style Library
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F1EA] sm:text-5xl text-balance">
            Explore {activeHaircuts.length} Haircut Designs
          </h1>
          <p className="mt-3 text-base text-[#A89F91]">
            Browse 7 categories of tailored fades, classic gentleman cuts, modern textures, and beard combinations. Click any style to inspect details or book immediately.
          </p>
        </div>

        {/* Search & Maintenance Bar */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A89F91]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search haircut by name or category..."
              aria-label="Search haircut by name or category"
              className="w-full rounded-lg border border-[#E8DFD1]/10 bg-[#141210] py-2.5 pr-4 pl-10 text-sm text-[#F5F1EA] placeholder-[#A89F91] focus:border-[#D4AF6A] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs text-[#A89F91] whitespace-nowrap">Maintenance:</span>
            {(['ALL', 'Low', 'Medium', 'High'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setMaintenanceFilter(lvl);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  maintenanceFilter === lvl
                    ? 'bg-[#D4AF6A] text-[#0C0B0A]'
                    : 'bg-[#141210] text-[#A89F91] border border-[#E8DFD1]/10 hover:text-[#F5F1EA]'
                }`}
              >
                {lvl === 'ALL' ? 'All Levels' : lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          className="mt-5 flex flex-wrap items-center gap-2 border-b border-[#E8DFD1]/10 pb-6"
          role="group"
          aria-label="Haircut categories"
        >
          {HAIRCUT_FILTER_GROUPS.map((group) => {
            const active = selectedCategory === group.category;
            return (
              <button
                key={group.label}
                type="button"
                onClick={() => handleCategoryChange(group.category)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#D4AF6A] text-[#0C0B0A]'
                    : 'border border-[#E8DFD1]/10 bg-[#141210] text-[#A89F91] hover:border-[#D4AF6A]/40 hover:text-[#F5F1EA]'
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>

        {/* Results Meta */}
        <div className="mt-6 flex items-center justify-between text-xs text-[#A89F91] tabular-nums">
          <span>
            Showing {visibleDesigns.length} of {filtered.length} designs
          </span>
          {(searchQuery || selectedCategory !== 'ALL' || maintenanceFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
                setMaintenanceFilter('ALL');
                setVisibleCount(PAGE_SIZE);
              }}
              className="font-medium text-[#D4AF6A] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Haircuts Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#E8DFD1]/10 bg-[#141210] p-12 text-center">
            <p className="font-display text-xl text-[#F5F1EA]">No haircut designs match your filter</p>
            <p className="mt-2 text-sm text-[#A89F91]">
              Try clearing your search term or switching back to All Styles.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDesigns.map((design, idx) => (
              <motion.article
                key={design.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(idx % PAGE_SIZE, 11) * 0.03,
                  ease: STUDIO_EASE,
                }}
                className="group studio-card-hover flex flex-col overflow-hidden rounded-xl border border-[#E8DFD1]/10 bg-[#141210]"
              >
                <button
                  type="button"
                  onClick={() => openDesignDetails(design)}
                  className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]"
                >
                  <HaircutVisual design={design} className="aspect-[4/3] w-full" />
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-[#A89F91]">
                    {design.category} <span aria-hidden="true">·</span> {design.maintenanceLevel} Maintenance
                  </p>
                  <h2 className="mt-1.5 font-display text-xl font-semibold text-[#F5F1EA]">
                    <Link
                      to={`/haircuts/${encodeURIComponent(toHaircutSlug(design.name))}`}
                      onClick={(e) => {
                        e.preventDefault();
                        openDesignDetails(design);
                      }}
                      className="hover:text-[#D4AF6A] transition-colors"
                    >
                      {design.name}
                    </Link>
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#A89F91]">
                    {design.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E8DFD1]/10 pt-4">
                    <span className="truncate text-xs text-[#A89F91]">{design.hairType}</span>
                    <Link
                      to={`/book?style=${encodeURIComponent(design.id)}`}
                      className="rounded-lg bg-[#D4AF6A] px-3.5 py-2 text-xs font-semibold text-[#0C0B0A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E5C585]"
                    >
                      Book This Style
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Load More / Pagination */}
        {hasMore && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="rounded-lg border border-[#D4AF6A] px-6 py-3 text-sm font-semibold text-[#D4AF6A] transition-colors hover:bg-[#D4AF6A] hover:text-[#0C0B0A]"
            >
              Load More Designs ({filtered.length - visibleCount} remaining)
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(filtered.length)}
              className="rounded-lg border border-[#E8DFD1]/15 px-5 py-3 text-sm font-medium text-[#A89F91] transition-colors hover:text-[#F5F1EA]"
            >
              Show All {filtered.length}
            </button>
          </div>
        )}

        {/* Haircut Selection & Maintenance Guide */}
        <Reveal>
          <section className="mt-16 rounded-2xl border border-[#E8DFD1]/10 bg-[#141210] p-7 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#D4AF6A] uppercase">
                  Style Selection Guide
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#F5F1EA] sm:text-3xl">
                  Matching Your Fade, Texture &amp; Maintenance Routine
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#A89F91]">
                  Low fades and classic taper cuts grow out cleanly over three to four weeks, while high skin fades and razor-defined crops deliver crisp contrast best refreshed every two weeks. Pair your chosen style with a sculpted beard transition in our booking menu.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                <Link
                  to="/services"
                  className="rounded-lg border border-[#D4AF6A]/45 px-4 py-2.5 text-xs font-semibold text-[#D4AF6A] transition-colors hover:bg-[#D4AF6A] hover:text-[#0C0B0A]"
                >
                  View Services &amp; Pricing
                </Link>
                <Link
                  to="/book"
                  className="rounded-lg bg-[#D4AF6A] px-4 py-2.5 text-xs font-semibold text-[#0C0B0A] transition-colors hover:bg-[#E5C585]"
                >
                  Book Appointment
                </Link>
              </div>
            </div>
          </section>
        </Reveal>
      </PageEnter>

      {/* Style Inspection Modal */}
      <AnimatePresence>
        {activeDesign && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDesignDetails}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="design-modal-title"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.24, ease: STUDIO_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-[#E8DFD1]/15 bg-[#141210] shadow-2xl"
            >
              <button
                type="button"
                onClick={closeDesignDetails}
                aria-label="Close style details"
                className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-[#F5F1EA] transition-colors hover:text-[#D4AF6A]"
              >
                <X className="h-5 w-5" />
              </button>
              <HaircutVisual design={activeDesign} eager className="aspect-[4/3] w-full" />
              <div className="p-6">
                <p className="text-xs text-[#D4AF6A]">
                  {activeDesign.category} <span aria-hidden="true">·</span> {activeDesign.maintenanceLevel} Maintenance
                </p>
                <h2 id="design-modal-title" className="mt-1 font-display text-2xl font-bold text-[#F5F1EA]">
                  {activeDesign.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#A89F91]">
                  {activeDesign.description}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E8DFD1]/10 pt-4 text-xs">
                  <div>
                    <span className="text-[#A89F91]">Suitable Hair Type</span>
                    <p className="mt-0.5 font-medium text-[#F5F1EA]">{activeDesign.hairType}</p>
                  </div>
                  <div>
                    <span className="text-[#A89F91]">Maintenance Level</span>
                    <p className="mt-0.5 font-medium text-[#F5F1EA]">{activeDesign.maintenanceLevel}</p>
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeDesignDetails}
                    className="rounded-lg border border-[#E8DFD1]/15 px-4 py-2.5 text-sm font-medium text-[#A89F91] transition-colors hover:text-[#F5F1EA]"
                  >
                    Close
                  </button>
                  <Link
                    to={`/book?style=${encodeURIComponent(activeDesign.id)}`}
                    className="rounded-lg bg-[#D4AF6A] px-5 py-2.5 text-sm font-semibold text-[#0C0B0A] transition-colors hover:bg-[#E5C585]"
                  >
                    Book This Style
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};
