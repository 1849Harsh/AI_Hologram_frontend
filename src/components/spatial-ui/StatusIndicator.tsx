interface StatusIndicatorProps {
  label: string;
  value: string;
  tone?: "cyan" | "blue" | "muted";
}

export function StatusIndicator({ label, value, tone = "cyan" }: StatusIndicatorProps) {
  return (
    <div className={`status-indicator status-indicator--${tone}`}>
      <span className="status-indicator__dot" />
      <span className="status-indicator__label">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
