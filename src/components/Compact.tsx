import { useRef, useState } from 'react';
import type { PricePlan, RoutePlan } from '../types';
import type { Forecast } from '../engine/forecast';
import type { Ride, RideContext } from '../engine/ride';
import { PLAN_LABELS, PRICES_CHECKED, formatMoney, formatPounds, limeFare, type Rates } from '../engine/pricing';
import { duration } from '../format';
import { otherFares, type FareRow } from './Receipt';
import styles from '../styles/LimeBikeSimulator.module.css';

/**
 * Pieces of the compact layout, for embeds with a fixed height (such as a news
 * site's iframe). They show the headline numbers and leave out the long lists.
 */

/** Before the ride: what red lights typically add on this route, in a sentence. */
export function CompactForecast({ forecast, signalCount }: { forecast: Forecast; signalCount: number }) {
  return (
    <div className={styles.compactNote} data-component="forecast">
      {signalCount === 0 ? (
        <>
          No traffic lights on this route, so you only pay for riding time:{' '}
          <strong>{formatMoney(forecast.freeFlowFare)}</strong>.
        </>
      ) : (
        <>
          On an average ride here, red lights add <strong>{formatMoney(forecast.meanExtra)}</strong> to
          the fare and <strong>{duration(forecast.meanDelay)}</strong> to the journey.
        </>
      )}
    </div>
  );
}

interface ResultProps {
  plan: RoutePlan;
  ctx: RideContext;
  ride: Ride;
  pricePlan: PricePlan;
  rates: Rates;
  /** Link to the full simulator, for the stop-by-stop receipt. */
  moreUrl?: string;
}

/** After the ride: the same trip on other bikes, one at a time. The meter above carries the verdict. */
export function CompactResult({ plan, ctx, ride, pricePlan, rates, moreUrl }: ResultProps) {
  const total = limeFare(pricePlan, ride.duration, rates);
  const rows: FareRow[] = [
    {
      id: 'this',
      name: 'This ride',
      basis: pricePlan === 'payg' ? 'Lime, pay as you go' : `Lime with ${PLAN_LABELS[pricePlan].name}`,
      fare: total,
      lights: total - limeFare(pricePlan, ctx.freeFlow.duration, rates),
    },
    ...otherFares({ plan, ctx, ride, rates, pricePlan }),
  ];

  return (
    <section className={styles.compactResult} data-component="compact-result">
      <FareCarousel rows={rows} />
      <p className={styles.faresNote}>
        Prices checked {PRICES_CHECKED}.
        {moreUrl && (
          <>
            {' '}
            <a href={moreUrl} target="_blank" rel="noopener">
              Full simulator ↗
            </a>
          </>
        )}
      </p>
    </section>
  );
}

/** One fare at a time, with arrows (and swipe, and arrow keys) to step through the rest. */
function FareCarousel({ rows }: { rows: FareRow[] }) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  // The list can shrink when the price plan changes, so wrap rather than trust the index.
  const current = index % rows.length;
  const row = rows[current];
  const step = (by: number) => setIndex((i) => (i + by + rows.length) % rows.length);

  return (
    <div
      className={styles.fares}
      role="group"
      aria-roledescription="carousel"
      aria-label="The same trip, priced differently"
      data-component="fare-carousel"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') step(-1);
        else if (e.key === 'ArrowRight') step(1);
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
      }}
    >
      <div className={styles.faresHead}>
        <span>Same trip, priced differently</span>
        <span>
          {current + 1} of {rows.length}
        </span>
      </div>
      <div className={styles.faresBody}>
        <button type="button" className={styles.faresArrow} aria-label="Previous fare" data-action="fare-prev" onClick={() => step(-1)}>
          <Chevron flip />
        </button>
        <div className={styles.fare} aria-live="polite" data-current={row.id === 'this'}>
          <div className={styles.fareTop}>
            <span>{row.name}</span>
            <strong>{formatPounds(row.fare)}</strong>
          </div>
          <small>{row.basis}</small>
          <small data-lights={row.lights >= 0.005}>
            {row.lights >= 0.005 ? `${formatMoney(row.lights)} of it down to red lights` : 'Red lights add nothing'}
          </small>
        </div>
        <button type="button" className={styles.faresArrow} aria-label="Next fare" data-action="fare-next" onClick={() => step(1)}>
          <Chevron />
        </button>
      </div>
    </div>
  );
}

function Chevron({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={flip ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  );
}
