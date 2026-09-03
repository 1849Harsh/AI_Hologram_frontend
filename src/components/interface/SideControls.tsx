import { HoloButton } from "../spatial-ui/HoloButton";
import { PANEL_IDS, type PanelId } from "../../types/hologram";

interface SideControlsProps {
  activePanel: PanelId | null;
  onActivate: (id: PanelId) => void;
}

const controls = [
  { id: PANEL_IDS.KNOWLEDGE, label: "KNOWLEDGE", detail: "Explore concepts", icon: "⌁" },
  { id: PANEL_IDS.VOICE, label: "VOICE", detail: "Audio interface", icon: "◒" },
  { id: PANEL_IDS.SYSTEM, label: "SYSTEM", detail: "Core telemetry", icon: "◈" },
  { id: PANEL_IDS.SETTINGS, label: "SETTINGS", detail: "Tune experience", icon: "⊙" },
] as const;

export function SideControls({ activePanel, onActivate }: SideControlsProps) {
  return (
    <nav className="side-controls" aria-label="Hologram controls">
      <span className="section-kicker">SPATIAL MODULES</span>
      <div className="side-controls__list">
        {controls.map((control) => (
          <HoloButton
            key={control.id}
            {...control}
            active={activePanel === control.id}
            onActivate={onActivate}
          />
        ))}
      </div>
    </nav>
  );
}
