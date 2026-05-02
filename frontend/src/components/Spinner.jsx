export default function Spinner({ message = "Chargement…" }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-muted">
      <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-3" />
      <div className="text-sm">{message}</div>
    </div>
  );
}
