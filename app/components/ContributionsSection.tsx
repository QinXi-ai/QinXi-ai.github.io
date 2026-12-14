'use client';

import { useMemo, useState } from 'react';
import {
  contributions,
  contributionStats,
  merges,
  mergedSearch,
  portfolioUpdated,
} from '../portfolio';

export function ContributionsSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of contributions) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return [
      { label: 'All', count: contributions.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({
        label,
        count,
      })),
    ];
  }, []);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return contributions;
    return contributions.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section
      id="contributions"
      className="section"
      aria-labelledby="contributions-title"
    >
      <div className="section-heading">
        <h2 id="contributions-title">Open source</h2>
        <a
          className="text-link"
          href={mergedSearch}
          target="_blank"
          rel="noreferrer"
        >
          All {contributionStats.merged} merged PRs ↗
        </a>
      </div>

      <details className="archive">
        <summary>
          Browse all {merges.length} contributions across{' '}
          {contributionStats.repositories} repositories
        </summary>
        <div>
          {merges.map((entry) => (
            <a
              key={entry.href}
              href={entry.href}
              target="_blank"
              rel="noreferrer"
            >
              <code>
                {entry.repo} {entry.number}
              </code>
              <span>{entry.title}</span>
              <time>{entry.date}</time>
            </a>
          ))}
        </div>
      </details>
      <p className="data-note">
        Public merges outside my personal namespace through{' '}
        <time dateTime={portfolioUpdated}>15 December 2026</time>.
      </p>
      <h3 className="highlights">Selected contributions</h3>
      <fieldset
        className="filter-bar"
        aria-label="Filter open-source contributions by domain"
      >
        {categories.map((cat) => {
          const active = selectedCategory === cat.label;
          return (
            <button
              key={cat.label}
              type="button"

              aria-pressed={active}
              className={active ? 'filter-pill is-active' : 'filter-pill'}
              onClick={() => setSelectedCategory(cat.label)}
            >
              <span>{cat.label}</span>
              <span className="filter-count">{cat.count}</span>
            </button>
          );
        })}
      </fieldset>

      <div className="contribution-grid">
        {filtered.map((item, index) => (
          <article className="contribution-card mineral-card" key={item.href}>
            <div className="contribution-top">
              <span>
                {String(index + 1).padStart(2, '0')} / {item.category}
              </span>
              <span className="merged-mark">Merged</span>
            </div>
            <p className="contribution-repo">
              {item.repo} <span>{item.number}</span>
            </p>
            <h3>
              <a href={item.href} target="_blank" rel="noreferrer">
                {item.title}{' '}
                <span className="arrow-glyph" aria-hidden="true">
                  ↗
                </span>
              </a>
            </h3>
            <p>{item.summary}</p>
            <div className="contribution-stats-line">{item.stats}</div>
            <div className="contribution-bottom">
              <span>{item.proof}</span>
              <time dateTime={item.mergedAt}>{item.mergedAt}</time>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
