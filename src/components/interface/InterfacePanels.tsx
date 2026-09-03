import { HoloPanel } from "../spatial-ui/HoloPanel";
import type { PanelId } from "../../types/hologram";

interface InterfacePanelsProps {
  activePanel: PanelId | null;
  onClose: () => void;
}

export function InterfacePanels({ activePanel, onClose }: InterfacePanelsProps) {
  if (!activePanel) return null;

  const panels = {
    knowledge: {
      eyebrow: "MODULE 01 / KNOWLEDGE",
      title: "Explore a concept",
      content: (
        <>
          <p className="panel-lead">The spatial library is ready for your next question.</p>
          <div className="panel-stat"><span>INDEXED TOPICS</span><strong>— — —</strong></div>
          <div className="panel-placeholder">Awaiting a focused learning session</div>
        </>
      ),
    },
    voice: {
      eyebrow: "MODULE 02 / VOICE",
      title: "Voice interface",
      content: (
        <>
          <p className="panel-lead">Voice controls will connect here in a future phase.</p>
          <div className="voice-orb"><span>MIC</span></div>
          <div className="panel-placeholder">Microphone offline / visual standby</div>
        </>
      ),
    },
    system: {
      eyebrow: "MODULE 03 / SYSTEM",
      title: "Core telemetry",
      content: (
        <>
          <p className="panel-lead">A quiet view of the local hologram instance.</p>
          <div className="telemetry-row"><span>RENDER PIPELINE</span><strong>STABLE</strong></div>
          <div className="telemetry-row"><span>SPATIAL CORE</span><strong>ACTIVE</strong></div>
          <div className="telemetry-row"><span>LATENCY</span><strong>LOCAL</strong></div>
        </>
      ),
    },
    settings: {
      eyebrow: "MODULE 04 / SETTINGS",
      title: "Tune experience",
      content: (
        <>
          <p className="panel-lead">Personalization controls will appear as the tutor evolves.</p>
          <div className="panel-stat"><span>HOLOGRAM MODE</span><strong>FOCUSED</strong></div>
          <div className="panel-stat"><span>VISUAL PROFILE</span><strong>CYAN / 01</strong></div>
        </>
      ),
    },
  }[activePanel];

  return (
    <div className="panel-layer">
      <HoloPanel id={activePanel} eyebrow={panels.eyebrow} title={panels.title} onClose={onClose}>
        {panels.content}
      </HoloPanel>
    </div>
  );
}
