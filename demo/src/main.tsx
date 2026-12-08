import React from 'react';
import ReactDOM from 'react-dom/client';
import { LimeBikeSimulator } from '../../src/LimeBikeSimulator';
import './demo.css';

// /DM is the compact build for the Daily Mail's iframe: it fills the frame at
// whatever height the frame is given, and links back here for the full detail.
const embed = /^\/dm\/?$/i.test(window.location.pathname);

if (embed) document.documentElement.dataset.embed = 'true';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {embed ? (
      <LimeBikeSimulator
        layout="compact"
        height="100vh"
        theme="light"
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
