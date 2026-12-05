export default function StatusMessage({ type = "error", title, message }) {
  if (!title && !message) return null;
  const styles =
    type === "success"
      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
      : type === "warning"
        ? "border-amber-400/30 bg-amber-400/10 text-amber-200"
        : "border-red-400/30 bg-red-400/10 text-red-200";

  return (
    <div className={`rounded-xl border p-4 ${styles}`} role="status">
      {title && <p className="font-bold">{title}</p>}
      {message && <p className="mt-1 text-sm opacity-90">{message}</p>}
    </div>
  );
}
