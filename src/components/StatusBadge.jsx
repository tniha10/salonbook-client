import { label } from "@/lib/format";

export default function StatusBadge({ value }) {
  return <span className={`badge badge-${value}`}>{label(value)}</span>;
}
