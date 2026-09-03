import { StatusIndicator } from "../spatial-ui/StatusIndicator";

export function SystemStatus() {
  return (
    <footer className="system-status">
      <div className="system-status__heading">
        <span className="section-kicker">SYSTEM STATUS</span>
        <span className="system-status__timestamp">LIVE / 09:42:18</span>
      </div>
      <div className="system-status__indicators">
        <StatusIndicator label="CORE" value="READY" />
        <StatusIndicator label="MEMORY" value="STANDBY" tone="blue" />
        <StatusIndicator label="LINK" value="LOCAL" tone="muted" />
      </div>
    </footer>
  );
}
