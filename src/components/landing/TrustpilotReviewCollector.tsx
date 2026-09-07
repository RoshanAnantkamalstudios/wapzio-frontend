"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    Trustpilot?: {
      loadFromElement: (element: HTMLElement | null, refresh?: boolean) => void;
    };
  }
}

/**
 * Trustpilot "Review Collector" TrustBox — the slim strip inviting visitors to
 * review Wapzio on Trustpilot. The bootstrap script only scans the DOM once,
 * when it first loads; in an SPA the widget div can mount after (or before)
 * that scan, so both paths call loadFromElement explicitly.
 *
 * Renders just the widget (52px tall) so the parent decides placement and
 * spacing — currently the hero (under the CTA buttons), above the FAQ, and
 * the footer's brand column.
 *
 * Two things about this template are worth knowing before styling around it,
 * both measured against the live widget rather than inferred:
 *
 *  - It scales its card to the width it is given and needs at least 220px to
 *    keep "Review us on Trustpilot" on one line. Narrower and it breaks in two;
 *    at ~100px it collapses into a cramped square.
 *  - It centres that card in its box and ignores data-style-alignment, so the
 *    only way to control where the card sits is to leave it no slack. Giving
 *    the widget a box the card fills is what puts it flush with its neighbours.
 *
 * data-theme is likewise inert here — the dark variant paints the same light
 * card — so callers on dark backgrounds get no benefit from setting it.
 */
const TrustpilotReviewCollector = ({
  className = "",
  theme = "light",
}: {
  className?: string;
  theme?: "light" | "dark";
}) => {
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Script already loaded (e.g. client-side navigation back to the homepage).
    window.Trustpilot?.loadFromElement(widgetRef.current, true);
  }, []);

  return (
    <div className={className}>
      <Script
        src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"
        strategy="afterInteractive"
        onLoad={() => window.Trustpilot?.loadFromElement(widgetRef.current, true)}
      />
      <div
        ref={widgetRef}
        className="trustpilot-widget"
        data-locale="en-US"
        data-template-id="56278e9abfbbba0bdcd568bc"
        data-businessunit-id="6a8d5a0713d4308f9af4016e"
        data-style-height="52px"
        data-style-width="100%"
        data-theme={theme}
        data-token="ecd1070e-9d04-4a57-ad6b-8a49a7ce8e4e"
      >
        <a href="https://www.trustpilot.com/review/wapzio.com" target="_blank" rel="noopener">
          Trustpilot
        </a>
      </div>
    </div>
  );
};

export default TrustpilotReviewCollector;
