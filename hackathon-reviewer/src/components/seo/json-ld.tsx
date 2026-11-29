/**
 * Schema.org structured data as JSON-LD. Rendered on the server, so it is part of the
 * first HTML response. `<` is escaped so no value can close the script tag early.
 */
export function JsonLd({ data }: { data: unknown }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
