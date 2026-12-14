import { ContributionsSection } from './components/ContributionsSection';
import { SiteChrome } from './components/SiteChrome';
import { Icon } from './components/Icons';
import { FluidForgeCanvas } from './components/FluidForgeCanvas';
import {
  drafts,
  contributionStats,
  identityPaper,
  latestPaper,
  projects,
  recognition,
  researchUpdated,
  selectionPaper,
} from './portfolio';

function Arrow() {
  return (
    <span className="arrow-glyph" aria-hidden="true">
      ↗
    </span>
  );
}

function getAwardTier(awardEn: string): string {
  const normalized = awardEn.toLowerCase();
  if (normalized.includes('first')) return 'tier-gold';
  if (normalized.includes('second')) return 'tier-teal';
  return 'tier-amethyst';
}

export default function Home() {
  return (
    <main id="top" className="portfolio">
      <a className="skip-link" href="#research">
        Skip to research
      </a>
      <SiteChrome />
      <section className="hero" aria-labelledby="hero-title">
        <FluidForgeCanvas />
        <div className="wrap hero-grid">
          <div className="hero-content">
            <div className="location">
              <i /> Wuhan University
            </div>
            <h1 id="hero-title">
              We will be the
              <br />
              generation that
              <br />
              <em>touches the stars.</em>
            </h1>
            <p lang="zh-CN">我们将会是触摸群星的一代</p>
            <div className="buttons">
              <a className="button button-primary" href="#research">
                Explore research <Icon name="down" />
              </a>
              <a
                className="button github"
                href="https://github.com/QinXi-ai"
                target="_blank"
                rel="noreferrer"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.39l-.01-1.49c-2.23.49-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.23 1.88.88 2.34.67.07-.52.28-.88.51-1.08-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.59.82-2.15-.08-.2-.35-1.02.08-2.13 0 0 .67-.22 2.2.82a7.7 7.7 0 0 1 4 0c1.52-1.04 2.19-.82 2.19-.82.44 1.11.17 1.93.09 2.13.51.56.82 1.27.82 2.15 0 3.08-1.88 3.75-3.66 3.95.29.25.54.74.54 1.49l-.01 2.32c0 .22.15.47.55.39A8 8 0 0 0 8 0Z" />
                </svg>
                GitHub <Arrow />
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap page-shell">
        <div className="stats">
          <a href="#research">
            <Icon name="book" />
            <div>
              <b>{4 + drafts.length}</b>
              <span>Research papers</span>
            </div>
          </a>
          <a href="#contributions">
            <Icon name="merge" />
            <div>
              <b>{contributionStats.merged}</b>
              <span>Merged PRs</span>
            </div>
          </a>
          <a href="#work">
            <Icon name="terminal" />
            <div>
              <b>{projects.length}</b>
              <span>Selected projects</span>
            </div>
          </a>
          <a href="#recognition">
            <Icon name="trophy" />
            <div>
              <b>{recognition.length}</b>
              <span>Awards</span>
            </div>
          </a>
        </div>
        <section
          id="research"
          className="section"
          aria-labelledby="research-title"
        >
          <div className="section-heading">
            <h2 id="research-title">Selected research</h2>
            <a className="text-link" href={latestPaper.href}>
              {latestPaper.venue} ↓
            </a>
          </div>
          <p className="research-intro">
            I’m Xi Qin. I study learning theory and AI evaluation at Wuhan
            University, and build open-source research tools.
          </p>
          <div className="drafts">
            {drafts.map((item) => (
              <article key={item.href} className="draft mineral-card">
                <div className="paper-meta">
                  <span className="tag">Draft</span>December 2026
                </div>
                <h3>
                  <a href={item.href} target="_blank" rel="noreferrer">
                    {item.title}
                  </a>
                </h3>
                <p>{item.description}</p>
                <div className="paper-links">
                  <a
                    className="text-link"
                    href={item.href + '/blob/main/' + item.pdf}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Paper <Arrow />
                  </a>
                  <a
                    className="text-link"
                    href={item.href + '/blob/main/' + item.guide}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Proof guide <Arrow />
                  </a>
                  <a
                    className="text-link"
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Code <Arrow />
                  </a>
                </div>
              </article>
            ))}
          </div>
          <article
            id="failure-steps-are-not-repair-intents"
            className="paper-feature mineral-card"
          >
            <div className="paper-main">
              <div className="paper-meta">
                <span className="tag tag-accepted">{latestPaper.status}</span>
                <span>{latestPaper.venue}</span>
              </div>
              <h3>{latestPaper.title}</h3>
              <p className="paper-lead">
                Do different blamed execution steps imply different repairs?
              </p>
              <p>
                We study expert-recommended actions from MP-Bench through a
                prediction-blind, human-audited model-assisted analysis of{' '}
                <strong>96 multi-agent traces</strong> and{' '}
                <strong>1,436 actions</strong>.
              </p>
              <p>
                In the primary analysis, <strong>85.1% of traces</strong>{' '}
                contain fewer distinct repair intents than blamed steps, while
                top repair-set alignment reaches <strong>95.7%</strong>. The
                findings show how step-level evaluation can overstate actionable
                diversity while often preserving the first repair priority.
              </p>
              <div className="paper-byline">
                <strong>{latestPaper.author}</strong>
                <span>
                  {latestPaper.venue} · {latestPaper.status}
                </span>
              </div>
            </div>
            <aside
              className="theorem-panel"
              aria-label="Repair-intent study highlights"
            >
              <p className="eyebrow">Multi-agent system diagnosis</p>
              <h4>
                From steps
                <br />
                to repair intents.
              </h4>
              <p className="theorem-caption">Primary analysis · MP-Bench</p>
              <dl>
                <div>
                  <dt>Multi-agent traces</dt>
                  <dd>96</dd>
                </div>
                <div>
                  <dt>Expert-recommended actions</dt>
                  <dd>1,436</dd>
                </div>
                <div>
                  <dt>Traces with fewer repair intents</dt>
                  <dd>85.1%</dd>
                </div>
                <div>
                  <dt>Top repair-set alignment</dt>
                  <dd>95.7%</dd>
                </div>
              </dl>
              <p className="theorem-note">
                Prediction-blind, human-audited model-assisted analysis of
                expert-recommended repair intent.
              </p>
            </aside>
          </article>

          <article className="paper-secondary mineral-card">
            <div>
              <p className="eyebrow">
                Preprint · Distribution testing · 23 October 2026
              </p>
              <h3>
                <a href={identityPaper.href} target="_blank" rel="noreferrer">
                  {identityPaper.title}
                </a>
              </h3>
              <p>
                How many samples are needed to test whether an unknown
                distribution equals a specified reference—at the total-variation
                radius actually given? I give an explicit characterization, up
                to universal constants, for every finite or countable reference
                distribution at the original radius.
              </p>
              <p>
                The preprint reports a resolution of{' '}
                <strong>Canonne&apos;s COLT 2024 Open Question 1</strong> in the
                countable-alphabet model, with matching upper and lower bounds
                and a polynomial-time factor-two approximation for explicit
                rational input.
              </p>
            </div>
            <div className="secondary-links">
              <span>Xi Qin · Wuhan University</span>
              <a
                className="text-link"
                href={identityPaper.pdf}
                target="_blank"
                rel="noreferrer"
              >
                Read the paper <Arrow />
              </a>
              <a className="text-link" href={identityPaper.source}>
                LaTeX source <span aria-hidden="true">↓</span>
              </a>
              <a
                className="text-link"
                href={identityPaper.leanRepo}
                target="_blank"
                rel="noreferrer"
              >
                Lean 4 proof ({identityPaper.leanModules} modules) <Arrow />
              </a>
              <a
                className="doi"
                href={`https://doi.org/${identityPaper.doi}`}
                target="_blank"
                rel="noreferrer"
              >
                DOI {identityPaper.doi} <Arrow />
              </a>
            </div>
          </article>

          <article className="paper-feature mineral-card">
            <div className="paper-main">
              <div className="paper-meta">
                <span className="tag">Preprint</span>
                <span>Learning theory · October 2026</span>
              </div>
              <h3>
                <a href={selectionPaper.href} target="_blank" rel="noreferrer">
                  {selectionPaper.title}
                </a>
              </h3>
              <p className="paper-lead">
                How much can you lose by keeping just three examples?
              </p>
              <p>
                For mean regression, this paper determines the exact worst-case
                risk inflation of selecting three support points, with
                repetition allowed, and predicting their equally weighted
                mean—in every dimension.
              </p>
              <p>
                The preprint addresses the <i>n</i> = 3 column of the
                data-selection question posed at COLT 2025, and characterizes
                how the extremal geometry changes with dimension.
              </p>
              <div className="paper-byline">
                <span>Xi Qin · Wuhan University</span>
                <span>03 October 2026</span>
              </div>
              <div className="paper-links">
                <a
                  className="button button-primary"
                  href={selectionPaper.pdf}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>Read the paper</span>
                  <Arrow />
                </a>
                <a className="text-link" href={selectionPaper.source}>
                  Source &amp; verification <span aria-hidden="true">↓</span>
                </a>
              </div>
              <a
                className="doi"
                href={`https://doi.org/${selectionPaper.doi}`}
                target="_blank"
                rel="noreferrer"
              >
                DOI {selectionPaper.doi} <Arrow />
              </a>
            </div>
            <aside
              className="theorem-panel"
              aria-label="Exact excess risk by dimension"
            >
              <p className="eyebrow">The sharp answer</p>
              <h4>F(d, 3) − 1</h4>
              <p className="theorem-caption">Worst-case excess risk ratio</p>
              <dl>
                <div>
                  <dt>d = 1, 2, 3</dt>
                  <dd>1 / 5</dd>
                </div>
                <div>
                  <dt>d = 4</dt>
                  <dd>(11 − √13) / 36</dd>
                </div>
                <div>
                  <dt>d = 5</dt>
                  <dd>(16 − 2√10) / 45</dd>
                </div>
                <div>
                  <dt>d ≥ 6</dt>
                  <dd>(d − 2) / (3d)</dd>
                </div>
              </dl>
              <p className="theorem-note">
                Exact constants in every dimension.
                <br />
                Manuscript, proofs, and verification scripts openly available.
              </p>
              <a href={selectionPaper.href} target="_blank" rel="noreferrer">
                View the Zenodo record <Arrow />
              </a>
            </aside>
          </article>

          <article className="paper-secondary mineral-card">
            <div>
              <p className="eyebrow">AI evaluation · arXiv:2608.19269 · v3</p>
              <h3>
                <a
                  href="https://arxiv.org/abs/2608.19269"
                  target="_blank"
                  rel="noreferrer"
                >
                  What Does an Evaluation License?
                </a>
              </h3>
              <p className="paper-subtitle">
                A Commit-Bound Census of Claim-Relative Inference in Inspect
                Evals
              </p>
              <p>
                A framework for connecting evaluation artifacts to the claims
                they support. The census records 124 eligible units: 14
                deterministic analyses and 110 typed stops that identify missing
                evidence.
              </p>
            </div>
            <div className="secondary-links">
              <span>Xi Qin · Wuhan University</span>
              <a
                className="text-link"
                href="https://arxiv.org/abs/2608.19269"
                target="_blank"
                rel="noreferrer"
              >
                Read on arXiv <Arrow />
              </a>
              <a
                className="text-link"
                href="https://github.com/QinXi-ai/evalspec-audit"
                target="_blank"
                rel="noreferrer"
              >
                Explore the code <Arrow />
              </a>
            </div>
          </article>

          <p className="data-note research-note">
            Research updated{' '}
            <time dateTime={researchUpdated}>15 December 2026</time>.
          </p>
        </section>

        <ContributionsSection />

        <section id="work" className="section" aria-labelledby="work-title">
          <div className="section-heading">
            <h2 id="work-title">Selected projects</h2>
          </div>
          <div className="project-list">
            {projects.map((item, index) => (
              <a
                className="project-row mineral-card"
                href={item.href}
                key={item.name}
                target="_blank"
                rel="noreferrer"
              >
                <span className="project-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="project-copy">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </div>
                <span className="project-language">{item.language}</span>
                <Arrow />
              </a>
            ))}
          </div>
        </section>

        <section
          id="recognition"
          className="section"
          aria-labelledby="recognition-title"
        >
          <div className="section-heading">
            <h2 id="recognition-title">Awards</h2>
          </div>
          <div className="recognition-list">
            {recognition.map((item) => (
              <article
                className={`recognition-row mineral-card ${getAwardTier(item.awardEn)}`}
                key={item.id}
              >
                <div className="recognition-award">
                  <strong>{item.awardEn}</strong>
                  <span lang="zh-CN">{item.awardZh}</span>
                  <time>{item.year}</time>
                </div>
                <div className="recognition-copy">
                  <h3>{item.eventEn}</h3>
                  <p className="recognition-zh" lang="zh-CN">
                    {item.eventZh}
                  </p>
                  <p className="recognition-track">
                    {item.trackEn} <span lang="zh-CN">/ {item.trackZh}</span>
                  </p>
                  <details>
                    <summary>
                      About the competition <span lang="zh-CN">/ 赛事介绍</span>
                    </summary>
                    <p>{item.descriptionEn}</p>
                    <p lang="zh-CN">{item.descriptionZh}</p>
                    <a
                      className="text-link"
                      href={item.source}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Official competition details <Arrow />
                    </a>
                  </details>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer>
          <div className="footer-invitation mineral-card">
            <p className="eyebrow">Good work starts with a conversation.</p>
            <h2>
              Let&apos;s compare <em>notes.</em>
            </h2>
            <a
              className="button button-primary footer-cta"
              href="mailto:3624951962qx@gmail.com"
            >
              <span>3624951962qx@gmail.com</span>
              <Arrow />
            </a>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Xi Qin</span>
            <span className="footer-motto">Nihil ultra testimonium.</span>
            <div>
              <a
                href="https://github.com/QinXi-ai"
                target="_blank"
                rel="noreferrer"
              >
                GitHub <Arrow />
              </a>
              <a href={latestPaper.href}>
                WSDM Findings <Arrow />
              </a>
              <a href="#top">Back to top ↑</a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
