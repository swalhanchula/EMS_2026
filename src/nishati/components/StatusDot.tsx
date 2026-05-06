type Status = "normal" | "high" | "critical" | "off";
const map: Record<Status, string> = {
  normal: "bg-success",
  high: "bg-warning",
  critical: "bg-destructive",
  off: "bg-inactive",
};
export function StatusDot({ status }: { status: Status }) {
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${map[status]}`} />;
}
