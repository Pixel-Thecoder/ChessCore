import React, { useState } from 'react';
import { BookOpen, Check, Copy } from 'lucide-react';
import { DOC_GUIDES, type DocGuide } from '../data/documentation';

interface DocumentationSectionProps {
  activeSlug: string;
  onSelectGuide: (slug: string) => void;
}

export function DocumentationSection({ activeSlug, onSelectGuide }: DocumentationSectionProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const activeGuide: DocGuide =
    DOC_GUIDES.find((g) => g.slug === activeSlug) ?? DOC_GUIDES[0];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <section id="documentation" className="border-b border-[#F4F4F4]/8 bg-[#101214] py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F4F4F4] sm:text-4xl">
              Documentation
            </h2>
            <p className="mt-2.5 max-w-2xl text-base text-[#A0A6AF]">
              Step-by-step guides for installing ChessCore, registering UCI engines, managing PGN libraries, and structuring opening repertoires.
            </p>
          </div>
          <span className="font-mono text-xs text-[#A0A6AF]">{activeGuide.filePath}</span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Guide Selector List */}
          <nav
            aria-label="Documentation guides"
            className="flex flex-col gap-2 lg:col-span-4"
          >
            {DOC_GUIDES.map((guide) => {
              const isActive = guide.slug === activeGuide.slug;
              return (
                <a
                  key={guide.slug}
                  href={`#docs/${guide.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectGuide(guide.slug);
                    if (typeof window !== 'undefined') {
                      window.history.replaceState(null, '', `#docs/${guide.slug}`);
                    }
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex flex-col rounded-xl border p-4 transition-colors duration-150 ${
                    isActive
                      ? 'border-[#70B58B] bg-[#20242A]'
                      : 'border-[#F4F4F4]/8 bg-[#181B20] hover:border-[#F4F4F4]/20 hover:bg-[#20242A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-[#F4F4F4]">
                      {guide.title}
                    </span>
                    <span className="text-xs text-[#82A9D6]">{guide.category}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#A0A6AF]">
                    {guide.summary}
                  </p>
                </a>
              );
            })}
          </nav>

          {/* Right: Active Documentation Reader */}
          <article
            aria-live="polite"
            className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-6 sm:p-8 lg:col-span-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4F4F4]/8 pb-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-[#70B58B]">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>{activeGuide.category}</span>
                </div>
                <h3 className="mt-1.5 font-display text-2xl font-bold text-[#F4F4F4]">
                  {activeGuide.title}
                </h3>
              </div>
              <span className="font-mono text-xs text-[#A0A6AF]">{activeGuide.filePath}</span>
            </div>

            <div className="mt-6 space-y-8">
              {activeGuide.sections.map((section) => (
                <div key={section.heading}>
                  <h4 className="font-display text-lg font-semibold text-[#F4F4F4]">
                    {section.heading}
                  </h4>
                  <div className="mt-2.5 space-y-3">
                    {section.paragraphs.map((p) => (
                      <p key={p} className="text-sm leading-relaxed text-[#A0A6AF]">
                        {p}
                      </p>
                    ))}
                  </div>

                  {section.steps && section.steps.length > 0 && (
                    <ol className="mt-4 space-y-2.5 rounded-lg border border-[#F4F4F4]/8 bg-[#101214] p-4">
                      {section.steps.map((step, idx) => (
                        <li key={step} className="flex items-start gap-3 text-sm text-[#F4F4F4]">
                          <span className="mt-0.5 font-mono text-xs font-semibold text-[#70B58B] tabular-nums">
                            0{idx + 1}.
                          </span>
                          <span className="leading-relaxed text-[#A0A6AF]">{step}</span>
                        </li>
                      ))}
                    </ol>
                  )}

                  {section.code && (
                    <div className="mt-4 overflow-hidden rounded-lg border border-[#F4F4F4]/10 bg-[#101214]">
                      <div className="flex items-center justify-between border-b border-[#F4F4F4]/8 px-3.5 py-2">
                        <span className="font-mono text-xs text-[#A0A6AF]">{section.code.label}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(section.code!.label, section.code!.content)}
                          aria-label={`Copy ${section.code.label}`}
                          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs text-[#A0A6AF] transition-colors hover:bg-[#20242A] hover:text-[#F4F4F4]"
                        >
                          {copiedKey === section.code.label ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#70B58B]" aria-hidden="true" />
                              <span className="text-[#70B58B]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#F4F4F4]">
                        <code>{section.code.content}</code>
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
