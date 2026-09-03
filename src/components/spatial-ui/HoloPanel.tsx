import type { ReactNode } from "react";
import type { PanelId } from "../../types/hologram";

interface HoloPanelProps {
  id: PanelId;
  eyebrow: string;
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function HoloPanel({ eyebrow, title, children, onClose }: HoloPanelProps) {
  return (
    <section className="holo-panel" aria-label={`${title} panel`}>
      <div className="holo-panel__scanline" />
      <header className="holo-panel__header">
        <div>
          <span className="holo-panel__eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
        </div>
        <button className="holo-panel__close" type="button" onClick={onClose} aria-label={`Close ${title} panel`}>
          ×
        </button>
      </header>
      <div className="holo-panel__content">{children}</div>
    </section>
  );
}
