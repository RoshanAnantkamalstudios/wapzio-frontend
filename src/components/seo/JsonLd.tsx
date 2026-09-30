/**
 * Renders a JSON-LD block. Server-rendered, so the markup is in the initial HTML
 * where crawlers read it — the same reason the marketing pages themselves had to
 * stop fetching their content in the browser.
 *
 * JSON.stringify escaping: "<" is replaced so a string inside the data can never
 * close the script tag early.
 */
const JsonLd = ({ data, id }: { data: Record<string, unknown>; id?: string }) => (
  <script
    id={id}
    type="application/ld+json"
    suppressHydrationWarning
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replace(/</g, "\\u003c"),
    }}
  />
);

export default JsonLd;
