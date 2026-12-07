import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { HAIRCUT_FILTER_GROUPS } from '../data/haircutsCatalog';
import { useStudio } from '../context/StudioContext';
import { HaircutDesign, MaintenanceLevel } from '../types/studio';
import { HaircutVisual } from '../components/HaircutVisual';

const PAGE_SIZE = 12;

export const HaircutsPage: React.FC = () => {
  const { haircuts } = useStudio();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [maintenanceFilter, setMaintenanceFilter] = useState<'ALL' | MaintenanceLevel>('ALL');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeDesign, setActiveDesign] = useState<HaircutDesign | null>(null);

  const activeHaircuts = useMemo(() => haircuts.filter((h) => h.active), [haircuts]);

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

  return (
    <main className="min-h-screen bg-[#101010] py-14 text-[#F5F5F5]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#C7A46A] uppercase">
            SRKDOST Style Library
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#F5F5F5] sm:text-5xl text-balance">
            Explore {activeHaircuts.length} Haircut Designs
          </h1>
          <p className="mt-3 text-base text-[#A7A7A7]">
            Browse 7 categories of tailored fades, classic gentleman cuts, modern textures, and beard combinations. Click any style to inspect details or book immediately.
          </p>
        </div>

        {/* Search & Maintenance Bar */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A7A7A7]"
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
              className="w-full rounded-lg border border-white/10 bg-[#171717] py-2.5 pr-4 pl-10 text-sm text-[#F5F5F5] placeholder-[#A7A7A7] focus:border-[#C7A46A] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs text-[#A7A7A7] whitespace-nowrap">Maintenance:</span>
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
                    ? 'bg-[#C7A46A] text-[#101010]'
                    : 'bg-[#171717] text-[#A7A7A7] border border-white/10 hover:text-[#F5F5F5]'
                }`}
              >
                {lvl === 'ALL' ? 'All Levels' : lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          className="mt-5 flex flex-wrap items-center gap-2 border-b border-white/10 pb-6"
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
                    ? 'bg-[#C7A46A] text-[#101010]'
                    : 'border border-white/10 bg-[#171717] text-[#A7A7A7] hover:border-[#C7A46A]/40 hover:text-[#F5F5F5]'
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>

        {/* Results Meta */}
        <div className="mt-6 flex items-center justify-between text-xs text-[#A7A7A7] tabular-nums">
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
              className="font-medium text-[#C7A46A] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Haircuts Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-[#171717] p-12 text-center">
            <p className="font-display text-xl text-[#F5F5F5]">No haircut designs match your filter</p>
            <p className="mt-2 text-sm text-[#A7A7A7]">
              Try clearing your search term or switching back to All Styles.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDesigns.map((design) => (
              <article
                key={design.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#171717] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#C7A46A]/40"
              >
                <button
                  type="button"
                  onClick={() => setActiveDesign(design)}
                  className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7A46A]"
                >
                  <HaircutVisual design={design} className="aspect-[4/3] w-full" />
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-[#A7A7A7]">
                    {design.category} <span aria-hidden="true">·</span> {design.maintenanceLevel} Maintenance
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveDesign(design)}
                    className="mt-1.5 text-left font-display text-xl font-semibold text-[#F5F5F5] hover:text-[#C7A46A]"
                  >
                    {design.name}
                  </button>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#A7A7A7]">
                    {design.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <span className="truncate text-xs text-[#A7A7A7]">{design.hairType}</span>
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
        )}

        {/* Load More / Pagination */}
        {hasMore && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="rounded-lg border border-[#C7A46A] px-6 py-3 text-sm font-semibold text-[#C7A46A] transition-colors hover:bg-[#C7A46A] hover:text-[#101010]"
            >
              Load More Designs ({filtered.length - visibleCount} remaining)
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(filtered.length)}
              className="rounded-lg border border-white/15 px-5 py-3 text-sm font-medium text-[#A7A7A7] hover:text-[#F5F5F5]"
            >
              Show All {filtered.length}
            </button>
          </div>
        )}
      </div>

      {/* Style Inspection Modal */}
      {activeDesign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="design-modal-title"
        >
          <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#171717]">
            <button
              type="button"
              onClick={() => setActiveDesign(null)}
              aria-label="Close style details"
              className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-[#F5F5F5] hover:text-[#C7A46A]"
            >
              <X className="h-5 w-5" />
            </button>
            <HaircutVisual design={activeDesign} className="aspect-[4/3] w-full" />
            <div className="p-6">
              <p className="text-xs text-[#C7A46A]">
                {activeDesign.category} <span aria-hidden="true">·</span> {activeDesign.maintenanceLevel} Maintenance
              </p>
              <h2 id="design-modal-title" className="mt-1 font-display text-2xl font-bold text-[#F5F5F5]">
                {activeDesign.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A7A7A7]">
                {activeDesign.description}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
                <div>
                  <span className="text-[#A7A7A7]">Suitable Hair Type</span>
                  <p className="mt-0.5 font-medium text-[#F5F5F5]">{activeDesign.hairType}</p>
                </div>
                <div>
                  <span className="text-[#A7A7A7]">Maintenance Level</span>
                  <p className="mt-0.5 font-medium text-[#F5F5F5]">{activeDesign.maintenanceLevel}</p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveDesign(null)}
                  className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#A7A7A7] hover:text-[#F5F5F5]"
                >
                  Close
                </button>
                <Link
                  to={`/book?style=${encodeURIComponent(activeDesign.id)}`}
                  className="rounded-lg bg-[#C7A46A] px-5 py-2.5 text-sm font-semibold text-[#101010] hover:bg-[#D4B47E]"
                >
                  Book This Style
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
