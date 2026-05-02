export default function KPICard({ label, value, suffix, icon, color = "primary", onClick }) {
  const couleurs = {
    primary: "bg-primary/10 text-primary",
    olive: "bg-olive/10 text-olive",
    success: "bg-success/10 text-success",
    alert: "bg-alert/10 text-alert",
    danger: "bg-danger/10 text-danger",
  };

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`card p-5 text-left w-full transition-all ${
        onClick ? "hover:shadow-md hover:-translate-y-0.5 cursor-pointer" : "cursor-default"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="text-sm text-muted font-medium">{label}</div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-bold text-darktext truncate">{value}</span>
            {suffix && (
              <span className="text-sm text-muted font-medium">{suffix}</span>
            )}
          </div>
        </div>
        {icon && (
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl ${couleurs[color]}`}>
            {icon}
          </div>
        )}
      </div>
    </button>
  );
}
