import { useState } from "react";
import { InteractionProvider, useInteractionSnapshot } from "./interaction";
import { InterfacePanels } from "./components/interface/InterfacePanels";
import { SideControls } from "./components/interface/SideControls";
import { SystemStatus } from "./components/interface/SystemStatus";
import { TopBar } from "./components/interface/TopBar";
import { HumanInterface } from "./components/interface/HumanInterface";
import { HologramScene } from "./components/hologram/HologramScene";
import { SpatialCursor } from "./components/spatial-ui/SpatialCursor";
import { useHologramStore } from "./state/hologramStore";
import { PANEL_IDS, type PanelId } from "./types/hologram";
import "./App.css";

function InteractionReadout() {
  const snapshot = useInteractionSnapshot();

  return (
    <div className="interaction-readout" aria-live="polite">
      <span className="interaction-readout__label">FOCUS TARGET</span>
      <strong>{snapshot.selectedObject ?? snapshot.hoveredObject ?? "AI CORE"}</strong>
      <span className="interaction-readout__line" />
      <span className="interaction-readout__hint">
        {snapshot.selectedObject ? "MODULE SELECTED" : "MOVE TO EXPLORE"}
      </span>
    </div>
  );
}

function AppExperience() {
  const { state, openPanel, closePanel } = useHologramStore();
  const [showHumanInterface, setShowHumanInterface] = useState(false);
  const activePanel = state.activePanel;

  const handlePanelActivate = (id: PanelId) => {
    if (activePanel === id) {
      closePanel();
      return;
    }
    openPanel(id);
  };

  return (
    <main className="experience-shell">
      <div className="experience-shell__atmosphere" />
      <TopBar
        onCommand={() => openPanel(PANEL_IDS.SYSTEM)}
        onHumanInterface={() => setShowHumanInterface((visible) => !visible)}
      />
      <section className="scene-viewport" aria-label="Interactive hologram environment">
        <HologramScene mode={state.hologramMode} />
      </section>

      <section className="hero-copy" aria-label="AI hologram introduction">
        <span className="hero-copy__eyebrow">PERSONAL LEARNING INTELLIGENCE</span>
        <h1>Think beyond<br /><em>the visible.</em></h1>
        <p>A spatial interface for curious minds.<br />Your next idea is already taking shape.</p>
      </section>

      <div className="core-label" aria-hidden="true">
        <span className="core-label__line" />
        <span>AI CORE / 01</span>
      </div>
      <InteractionReadout />
      <SideControls activePanel={activePanel} onActivate={handlePanelActivate} />
      <SystemStatus />
      <InterfacePanels activePanel={activePanel} onClose={closePanel} />
      {showHumanInterface && <HumanInterface />}
      <SpatialCursor />

      <div className="corner-mark corner-mark--left" aria-hidden="true">◜</div>
      <div className="corner-mark corner-mark--right" aria-hidden="true">◝</div>
    </main>
  );
}

function App() {
  return (
    <InteractionProvider>
      <AppExperience />
    </InteractionProvider>
  );
}

export default App;