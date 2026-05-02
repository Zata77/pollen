export default function Topbar({ title, subtitle, action }) {
  return (
    <header className="bg-white border-b border-border px-6 py-4 sticky top-0 z-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-darktext">{title}</h1>
          {subtitle && (
            <p className="text-sm text-muted mt-0.5">{subtitle}</p>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
    </header>
  );
}
