export default function Badge({ children, color = "bg-gray-100 text-gray-700" }) {
  return <span className={`badge ${color}`}>{children}</span>;
}
