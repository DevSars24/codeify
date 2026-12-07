/**
 * Renders schema.org structured data. Server component: adds no client JS.
 * `<` is escaped so content containing "</script>" cannot break out of the tag.
 */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
