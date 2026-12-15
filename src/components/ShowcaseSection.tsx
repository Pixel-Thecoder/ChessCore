import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { SHOWCASE_ITEMS, type ShowcaseItem } from '../data/showcase';
import { ShowcaseThumbnail } from './ShowcaseThumbnails';

export function ShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeItem: ShowcaseItem | null = activeIndex !== null ? SHOWCASE_ITEMS[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIndex(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % SHOWCASE_ITEMS.length));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev - 1 + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex]);

  return (
    <section id="screenshots" className="border-b border-[#F4F4F4]/8 bg-[#101214] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F4F4] sm:text-4xl">
              Inside ChessCore
            </h2>
            <p className="mt-2.5 max-w-2xl text-base text-[#A0A6AF]">
              Interactive interface concept previews illustrating ChessCore’s planned desktop views. Click any view to inspect it in full detail.
            </p>
          </div>
          <span className="text-xs font-medium text-[#82A9D6]">
            Concept Previews · Not Captured Binary Screenshots
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Inspect ${item.title} concept preview`}
              className="group flex flex-col rounded-xl border border-[#F4F4F4]/8 bg-[#20242A] p-4 text-left transition-colors duration-150 hover:border-[#70B58B]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#70B58B]"
            >
              <ShowcaseThumbnail viewId={item.id} />

              <div className="mt-4 flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F4F4F4] group-hover:text-[#70B58B] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#A0A6AF]">
                    {item.subtitle} · Concept Preview
                  </p>
                </div>
                <Expand className="mt-0.5 h-4 w-4 shrink-0 text-[#A0A6AF] group-hover:text-[#F4F4F4]" aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Accessible Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="showcase-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101214]/90 p-4 backdrop-blur-sm"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="w-full max-w-4xl rounded-xl border border-[#F4F4F4]/15 bg-[#181B20] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#F4F4F4]/8 pb-4">
              <div>
                <p className="text-xs font-medium text-[#82A9D6]">
                  Concept Preview · {activeIndex + 1} of {SHOWCASE_ITEMS.length}
                </p>
                <h3 id="showcase-modal-title" className="mt-1 font-display text-2xl font-bold text-[#F4F4F4]">
                  {activeItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close preview modal"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] text-[#F4F4F4] transition-colors hover:bg-[#101214]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ShowcaseThumbnail viewId={activeItem.id} large />
              </div>
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="text-sm font-medium text-[#70B58B]">{activeItem.subtitle}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A0A6AF]">
                    {activeItem.description}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-[#F4F4F4]/8 pt-4 text-sm text-[#F4F4F4]">
                    {activeItem.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#70B58B]" aria-hidden="true" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#F4F4F4]/8 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex - 1 + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length)
                    }
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-3.5 py-2 text-xs font-medium text-[#F4F4F4] transition-colors hover:bg-[#101214]"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex + 1) % SHOWCASE_ITEMS.length)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-3.5 py-2 text-xs font-medium text-[#F4F4F4] transition-colors hover:bg-[#101214]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
