type SearchParams = Record<string, string | string[] | undefined>;

// Shows a one-off message passed in the URL, like ?message=... or ?error=...
// This replaces Flask's flash() messages.
export default function Flash({ params }: { params: SearchParams }) {
  const error = typeof params.error === "string" ? params.error : undefined;
  const message = typeof params.message === "string" ? params.message : undefined;
  if (error) return <p className="flash error">{error}</p>;
  if (message) return <p className="flash">{message}</p>;
  return null;
}
