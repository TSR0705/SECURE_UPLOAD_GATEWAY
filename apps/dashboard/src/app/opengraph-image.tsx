import { ImageResponse } from 'next/og';
import { SYMBOL_CUT, SYMBOL_LOWER, SYMBOL_UPPER } from '../components/brand/sug-symbol';

// Social preview image (Open Graph and X), rendered once at build time.
export const alt =
  'Secure Upload Gateway: secure file uploads, verified before they become trusted';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const symbol = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><mask id="c" maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256"><rect width="256" height="256" fill="#fff"/><path d="${SYMBOL_CUT}" fill="none" stroke="#000" stroke-width="26" stroke-linecap="round"/></mask><g mask="url(#c)"><path d="${SYMBOL_UPPER}" fill="#F4F5F1"/><path d="${SYMBOL_LOWER}" fill="#DFFF83"/></g></svg>`;

const STEPS = ['Upload', 'Quarantine', 'Analyse', 'Decide', 'Verify', 'Encrypt', 'Promote'];

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 72px',
        background: 'radial-gradient(circle at 78% 30%, #2a3318 0%, #101110 55%)',
        color: '#F4F5F1',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <img
          src={`data:image/svg+xml;utf8,${encodeURIComponent(symbol)}`}
          width={64}
          height={64}
          alt=""
        />
        <div style={{ fontSize: 34, letterSpacing: -0.5 }}>Secure Upload Gateway</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontSize: 64, letterSpacing: -1.5, lineHeight: 1.08 }}>
          Secure file uploads.
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 64,
            letterSpacing: -1.5,
            lineHeight: 1.08,
            color: '#A0A39C',
          }}
        >
          <span>Verified before they become</span>
          <span style={{ color: '#DFFF83', marginLeft: 16 }}>trusted.</span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {STEPS.map((s, i) => (
          <div
            key={s}
            style={{
              display: 'flex',
              padding: '10px 18px',
              borderRadius: 999,
              fontSize: 22,
              border: `2px solid ${i === 4 ? '#DFFF83' : '#3A3E38'}`,
              color: i === 4 ? '#DFFF83' : '#D6D9D2',
            }}
          >
            {s}
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
