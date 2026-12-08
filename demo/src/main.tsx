import React from 'react';
import ReactDOM from 'react-dom/client';
import { LimeBikeSimulator } from '../../src/LimeBikeSimulator';
import './demo.css';

// /DM is the compact build for the Daily Mail's iframe: it fills the frame at
// whatever height the frame is given, and links back here for the full detail.
const embed = /^\/dm\/?$/i.test(window.location.pathname);

if (embed) {
  document.documentElement.dataset.embed = 'true';
  reportHeight();
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {embed ? (
      <LimeBikeSimulator
        layout="compact"
        height="100vh"
        theme="light"
        syncUrl={false}
        moreUrl={`${window.location.origin}/`}
      />
    ) : (
      // The public demo: the component filling the page, with the route picker on.
      <main className="demo">
        <LimeBikeSimulator height="min(760px, calc(100vh - 48px))" />
        <p className="credit">
          A model, not a measurement. Route data © OpenStreetMap contributors. Not affiliated with Lime.
        </p>
      </main>
    )}
  </React.StrictMode>
);

/**
 * Tells the host page how tall the embed would like to be, for hosts that size
 * iframes to their content (AMP's amp-iframe, and anything listening for the
 * generic message). The height is the panel plus a comfortable map, and it only
 * ever grows, so the article does not jump about as a ride starts and ends.
 */
function reportHeight() {
  if (window.parent === window) return;
  const MAP = 240;
  let sent = 0;
  const send = () => {
    const root = document.querySelector<HTMLElement>('[data-component="lime-simulator"]');
    const panel = root?.firstElementChild?.lastElementChild as HTMLElement | null | undefined;
    if (!root || !panel) return;
    const height = Math.ceil(panel.offsetHeight + MAP + 2);
    if (height <= sent) return;
    sent = height;
    window.parent.postMessage({ sentinel: 'amp', type: 'embed-size', height }, '*');
    window.parent.postMessage({ type: 'lime-simulator:height', height }, '*');
  };
  const observer = new ResizeObserver(send);
  // The component renders after this runs; watch for its panel to appear.
  const watch = () => {
    const panel = document.querySelector('[data-component="lime-simulator"]')?.firstElementChild?.lastElementChild;
    if (panel) observer.observe(panel);
    else requestAnimationFrame(watch);
  };
  watch();
}
