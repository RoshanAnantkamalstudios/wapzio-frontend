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
 * The TrustBox draws a fixed-size white card and centres it in whatever width
 * it is given, which is why the footer passes alignment="left": otherwise the
 * card sits indented from the badge stacked above it, with no way to tell from
 * the outside how far. theme is left at its default everywhere — the dark
 * variant makes no difference to this template, which paints its light card
 * either way.
 */
const TrustpilotReviewCollector = ({
  className = "",
  theme = "light",
  alignment,
}: {
  className?: string;
  theme?: "light" | "dark";
  alignment?: "left" | "center" | "right";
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
        {...(alignment ? { "data-style-alignment": alignment } : {})}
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
