import { useCallback, useState } from "react";
import {
  HOLOGRAM_MODES,
  type HologramMode,
  type HologramState,
  type PanelId,
} from "../types/hologram";

const INITIAL_STATE: HologramState = {
  activePanel: null,
  hologramMode: HOLOGRAM_MODES.IDLE,
  debugMode: false,
};

export function useHologramStore() {
  const [state, setState] = useState<HologramState>(INITIAL_STATE);

  const openPanel = useCallback((activePanel: PanelId) => {
    setState((current) => ({ ...current, activePanel, hologramMode: HOLOGRAM_MODES.FOCUSED }));
  }, []);

  const closePanel = useCallback(() => {
    setState((current) => ({ ...current, activePanel: null, hologramMode: HOLOGRAM_MODES.IDLE }));
  }, []);

  const setMode = useCallback((hologramMode: HologramMode) => {
    setState((current) => ({ ...current, hologramMode }));
  }, []);

  const toggleDebug = useCallback(() => {
    setState((current) => ({ ...current, debugMode: !current.debugMode }));
  }, []);

  return { state, openPanel, closePanel, setMode, toggleDebug };
}
