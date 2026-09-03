export const HOLOGRAM_MODES = {
  IDLE: "idle",
  FOCUSED: "focused",
  EXPLORE: "explore",
} as const;

export type HologramMode = (typeof HOLOGRAM_MODES)[keyof typeof HOLOGRAM_MODES];

export const PANEL_IDS = {
  KNOWLEDGE: "knowledge",
  VOICE: "voice",
  SYSTEM: "system",
  SETTINGS: "settings",
} as const;

export type PanelId = (typeof PANEL_IDS)[keyof typeof PANEL_IDS];

export interface HologramState {
  activePanel: PanelId | null;
  hologramMode: HologramMode;
  debugMode: boolean;
}
