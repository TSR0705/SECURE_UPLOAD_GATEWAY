import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import s from '../welcome.module.css';
import { GatewayScene } from './scene';

const LINE_1 = ['Secure', 'file', 'uploads.'];
const LINE_2 = ['Verified', 'before', 'they', 'become'];

const MARQUEE = [
  'PDF active content',
  'Office macros',
  'Archive bombs',
  'Magic bytes vs. extension',
  'ClamAV signatures',
  'YARA-X rules',
  'SHA-256 re-verification',
];

export function Hero() {
  /*
   * The entrance is CSS-only (see .enter / .word in the stylesheet). Only the headline words and
   * the pill animate; the lead paragraph and the buttons are painted immediately so the main
   * content is readable at first paint.
   */
  let i = 0;
  const word = (w: string, cls?: string) => (
    <span
      key={w}
      className={`${s.word} ${cls ?? ''}`}
      style={{ '--d': `${45 * i++}ms` } as React.CSSProperties}
    >
      {w}
    </span>
  );
  const enter = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties;

  return (
    <section className={s.hero} id="top" aria-labelledby="hero-title">
      <div className={`${s.container} ${s.heroCopy}`}>
        <div className={s.enter} style={enter(0)}>
          <a href="#pricing" className={s.beamPill}>
            <span className={s.beamDot} />
            Developer beta is open
            <span className={s.beamSep} />
            <span className={s.beamCta}>
              See what is free <ArrowRight size={13} aria-hidden />
            </span>
          </a>
        </div>

        <h1
          id="hero-title"
          className={s.display}
          aria-label="Secure file uploads. Verified before they become trusted."
        >
          <span className={s.displayLine} aria-hidden="true">
            {LINE_1.flatMap((w, k) => (k ? [' ', word(w)] : [word(w)]))}
          </span>{' '}
          <span className={`${s.displayLine} ${s.displayMuted}`} aria-hidden="true">
            {LINE_2.flatMap((w, k) => (k ? [' ', word(w)] : [word(w)]))}{' '}
            {word('trusted.', s.trusted)}
          </span>
        </h1>

        <p className={s.lead}>
          Every upload is quarantined, checked and re-verified byte for byte before your app can use
          it.
        </p>

        <div className={s.ctaRow}>
          <Link href="/console/signup" className={`${s.btn} ${s.btnPrimary} ${s.btnShine}`}>
            Create a free account <ArrowRight size={16} aria-hidden />
          </Link>
          <a href="#developers" className={`${s.btn} ${s.btnGhost}`}>
            Explore the developer workflow
          </a>
        </div>
        <p className={s.heroFacts}>Free beta · three API calls · no card</p>
      </div>

      <div className={s.enterScene}>
        <GatewayScene />
      </div>

      <div className={s.marquee} aria-label="What the gateway checks">
        <div className={s.marqueeTrack}>
          {[0, 1, 2, 3].map((dup) => (
            <ul key={dup} aria-hidden={dup > 0}>
              {MARQUEE.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
