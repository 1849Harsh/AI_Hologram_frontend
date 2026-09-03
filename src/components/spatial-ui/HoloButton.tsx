import type { ReactNode } from "react";
import type { PanelId } from "../../types/hologram";

interface HoloButtonProps {
  id: PanelId;
  label: string;
  detail: string;
  icon: ReactNode;
  active: boolean;
  onActivate: (id: PanelId) => void;
}

export function HoloButton({ id, label, detail, icon, active, onActivate }: HoloButtonProps) {
  return (
    <button
      className={`holo-button${active ? " holo-button--selected" : ""}`}
      type="button"
      aria-pressed={active}
      onClick={() => onActivate(id)}
    >
      <span className="holo-button__icon" aria-hidden="true">{icon}</span>
      <span className="holo-button__copy">
        <span className="holo-button__label">{label}</span>
        <span className="holo-button__detail">{detail}</span>
      </span>
      <span className="holo-button__arrow" aria-hidden="true">↗</span>
    </button>
  );
}
