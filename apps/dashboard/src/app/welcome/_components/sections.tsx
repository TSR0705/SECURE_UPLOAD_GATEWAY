import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import s from '../welcome.module.css';
import { Reveal } from './fx';
import { DOCS, REPO_URL, USE_CASES } from './content';
import { SugSymbol, SymbolPattern } from './symbol';

export function UseCases() {
  return (
    <section id="use-cases" className={s.section} aria-labelledby="uses-title">
      <div className={s.container}>
        <Reveal className={s.sectionHead}>
          <div>
            <p className={s.eyebrow}>Where it fits</p>
            <h2 id="uses-title" className={s.h2} style={{ marginTop: 16 }}>
              Anywhere a user can hand your system a file.
            </h2>
          </div>
          <p className={s.body}>Each project picks a policy preset.</p>
        </Reveal>
        <ul className={s.uses}>
          {USE_CASES.map((u, i) => (
            <li key={u.title} className={s.use}>
              <span className={s.useNum}>{String(i + 1).padStart(2, '0')}</span>
              <h3 className={s.h3}>{u.title}</h3>
              <p className={s.body}>{u.body}</p>
              <div className={s.useTags}>
                {u.tags.map((t) => (
                  <span key={t} className={s.chip}>
                    {t}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Architecture() {
  return (
    <section id="architecture" className={s.section} aria-labelledby="arch-title">
      <div className={s.container}>
        <Reveal className={s.sectionHead}>
          <div>
            <p className={s.eyebrow}>Trust boundaries</p>
            <h2 id="arch-title" className={s.h2} style={{ marginTop: 16 }}>
              Separate zones. Separate identities. One audit trail.
            </h2>
          </div>
          <p className={s.body}>Each service has its own credentials and one job.</p>
        </Reveal>

        <figure style={{ margin: 0 }} aria-labelledby="arch-caption">
          <div className={s.arch}>
            <div className={s.archZone}>
              <div className={s.zoneLabel}>
                <span>Untrusted</span>
                <span>01</span>
              </div>
              <div className={s.archNodes}>
                <div className={s.node}>
                  <b>Your application</b>
                  <small>scoped API key</small>
                </div>
                <div className={s.node}>
                  <b>End user&rsquo;s file</b>
                  <small>single-use upload token</small>
                </div>
              </div>
            </div>
            <div className={s.archConn} aria-hidden="true">
              <span>upload token</span>
              <i />
              <span>bytes → quarantine</span>
            </div>
            <div className={`${s.archZone} ${s.archAnalysis}`}>
              <div className={s.zoneLabel}>
                <span>Quarantine and analysis</span>
                <span>02</span>
              </div>
              <div className={s.archNodes}>
                <div className={s.node}>
                  <b>Gateway API</b>
                  <small>writes quarantine only</small>
                </div>
                <div className={s.node}>
                  <b>Quarantine bucket</b>
                  <small>versioned · SHA-256 recorded</small>
                </div>
                <div className={s.node}>
                  <b>Scanner</b>
                  <small>ClamAV · YARA-X · no internet route</small>
                </div>
                <div className={s.node}>
                  <b>Decision engine</b>
                  <small>R1–R7 · fail-closed</small>
                </div>
              </div>
            </div>
            <div className={s.archConn} aria-hidden="true">
              <span>ALLOW + bound sha256</span>
              <i />
              <span>promoter only</span>
            </div>
            <div className={`${s.archZone} ${s.archZoneTrusted}`}>
              <div className={s.zoneLabel}>
                <span style={{ color: 'var(--lime)' }}>Trusted</span>
                <span>03</span>
              </div>
              <div className={s.archNodes}>
                <div className={s.node}>
                  <b>Promoter</b>
                  <small>re-read · re-hash · encrypt</small>
                </div>
                <div className={s.node}>
                  <b>Clean bucket</b>
                  <small>AES-256-GCM · create-only</small>
                </div>
              </div>
            </div>
          </div>
          <div className={s.auditBar}>
            <span className={`${s.status} ${s['s-lime']}`}>audit</span>
            <span>One hash-chained, append-only log for every service.</span>
          </div>
          <figcaption id="arch-caption" className={s.note} style={{ marginTop: 12 }}>
            Simplified.{' '}
            <a href={DOCS.architecture} style={{ textDecoration: 'underline' }}>
              Learn more: system architecture
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export function Pricing() {
  return (
    <section id="pricing" className={s.section} aria-labelledby="pricing-title">
      <div className={s.container}>
        <Reveal className={s.sectionHead}>
          <div>
            <p className={s.eyebrow}>Pricing</p>
            <h2 id="pricing-title" className={s.h2} style={{ marginTop: 16 }}>
              Free while in developer beta.
            </h2>
          </div>
          <p className={s.body}>One plan today. Paid plans do not exist yet.</p>
        </Reveal>
        <div className={s.plans}>
          <article className={`${s.plan} ${s.planCurrent}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className={s.h3}>Developer beta</h3>
              <span className={`${s.status} ${s['s-lime']}`}>available</span>
            </div>
            <div className={s.price}>Free</div>
            <ul className={s.planList}>
              <li>3 projects per organisation</li>
              <li>10 active API keys</li>
              <li>1,000 uploads per month</li>
              <li>All analysis layers and policy presets</li>
              <li>Developer console and audit trail</li>
            </ul>
            <Link href="/console/signup" className={`${s.btn} ${s.btnPrimary}`}>
              Create a free account <ArrowRight size={16} aria-hidden />
            </Link>
          </article>
          <div className={s.planNotes}>
            <h3 className={s.h3}>Good to know</h3>
            <ul className={s.planList}>
              <li>No card needed: there is no billing yet.</li>
              <li>
                <span>
                  No SLA or certification yet. See the{' '}
                  <a href={DOCS.limitations} className={s.inlineLink}>
                    known limitations
                  </a>
                  .
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section className={`${s.closing} ${s.container}`} aria-labelledby="closing-title">
      <div className={s.limePanel}>
        <SymbolPattern className={s.limePattern} />
        <h2 id="closing-title" className={`${s.closingTitle}`}>
          Trust every file. Verify every byte.
        </h2>
        <p className={s.lead} style={{ position: 'relative' }}>
          Give your application a controlled, verifiable path from untrusted upload to trusted
          storage.
        </p>
        <div className={s.ctaRow} style={{ position: 'relative' }}>
          <Link href="/console/signup" className={`${s.btn} ${s.btnDark}`}>
            Create a free account <ArrowRight size={16} aria-hidden />
          </Link>
          <a
            href={DOCS.quickstart}
            className={`${s.btn} ${s.btnGhost} ${s.limeBtnGhost}`}
            target="_blank"
            rel="noreferrer"
          >
            Read the quick start
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className={s.container}>
      <div className={s.footer}>
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          <span className={s.brand}>
            <SugSymbol />
            Secure Upload Gateway
          </span>
          <p className={s.note} style={{ maxWidth: 320 }}>
            Quarantine-first file ingestion with deterministic decisions and exact-artifact
            verification.
          </p>
        </div>
        <div>
          <h3>Product</h3>
          <ul>
            <li>
              <a href="#pipeline">How it works</a>
            </li>
            <li>
              <a href="#security">Security</a>
            </li>
            <li>
              <a href="#pricing">Pricing</a>
            </li>
            <li>
              <Link href="/console/login">Developer console</Link>
            </li>
          </ul>
        </div>
        <div>
          <h3>Developers</h3>
          <ul>
            <li>
              <a href={DOCS.quickstart}>Quick start</a>
            </li>
            <li>
              <a href={DOCS.apiReference}>API reference</a>
            </li>
            <li>
              <a href={DOCS.sdk}>TypeScript SDK</a>
            </li>
            <li>
              <a href={REPO_URL}>GitHub</a>
            </li>
          </ul>
        </div>
        <div>
          <h3>Trust</h3>
          <ul>
            <li>
              <a href={DOCS.controls}>Security controls</a>
            </li>
            <li>
              <a href={DOCS.limitations}>Known limitations</a>
            </li>
            <li>
              <a href={DOCS.security}>Report a vulnerability</a>
            </li>
            <li>
              <a href={DOCS.changelog}>Changelog</a>
            </li>
          </ul>
        </div>
      </div>
      <div className={s.footerBottom}>
        <span>© 2026 Secure Upload Gateway. All rights reserved.</span>
        <Link href="/login">Operator sign-in</Link>
      </div>
    </footer>
  );
}
