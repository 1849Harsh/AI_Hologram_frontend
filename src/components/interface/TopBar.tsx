interface TopBarProps {
  onCommand: () => void;
  onHumanInterface: () => void;
}

export function TopBar({ onCommand, onHumanInterface }: TopBarProps) {
  return (
    <header className="top-bar">
      <div className="brand-lockup">
        <span className="brand-lockup__mark" aria-hidden="true">✦</span>
        <div>
          <div className="brand-lockup__name">AI_HOLOGRAM</div>
          <div className="brand-lockup__subtitle">SPATIAL INTELLIGENCE SYSTEM</div>
        </div>
      </div>
      <div className="top-bar__right">
        <span className="top-bar__time">LOCAL INSTANCE / 01</span>
        <button className="sensor-button" type="button" onClick={onHumanInterface}>
          <span aria-hidden="true">✧</span> SENSORS
        </button>
        <button className="command-button" type="button" onClick={onCommand}>
          <span>⌘</span> COMMAND
        </button>
      </div>
    </header>
  );
}
