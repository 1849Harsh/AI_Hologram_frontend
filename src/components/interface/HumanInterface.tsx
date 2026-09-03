import { useHumanInterface } from "../../hooks/useHumanInterface";

export function HumanInterface() {
  const {
    videoRef,
    status,
    cameraEnabled,
    microphoneEnabled,
    handDetected,
    handTrackingEnabled,
    gesture,
    audioLevel,
    message,
    transcript,
    speechSupported,
    start,
    stop,
  } = useHumanInterface();
  const active = status === "active";

  return (
    <section className={`human-interface human-interface--${status}`} aria-label="Human interface sensors">
      <video ref={videoRef} className="human-interface__video" muted playsInline aria-hidden="true" />
      <div className="human-interface__header">
        <div>
          <span className="section-kicker">HUMAN INTERFACE / 05</span>
          <h2>Presence layer</h2>
        </div>
        <span className="human-interface__status"><i />{active ? "LIVE" : status.toUpperCase()}</span>
      </div>
      <p className="human-interface__message">{message}</p>
      <div className="human-interface__signals">
        <div><span className={cameraEnabled ? "signal-on" : ""}>◉</span><small>CAMERA</small><strong>{cameraEnabled ? "READY" : "OFF"}</strong></div>
        <div><span className={microphoneEnabled ? "signal-on" : ""}>◌</span><small>MICROPHONE</small><strong>{microphoneEnabled ? `${Math.round(audioLevel * 100)}%` : "OFF"}</strong></div>
        <div><span className={handDetected ? "signal-on" : ""}>✧</span><small>HAND TRACK</small><strong>{!active ? "OFF" : !handTrackingEnabled ? "UNAVAILABLE" : handDetected ? gesture.replace("_", " ").toUpperCase() : "SEARCHING"}</strong></div>
      </div>
      <div className="human-interface__meter"><span style={{ transform: `scaleX(${Math.max(audioLevel, handDetected ? 0.35 : 0)})` }} /></div>
      <button className="human-interface__action" type="button" onClick={active ? stop : () => void start()}>
        {active ? "DISCONNECT SENSORS" : "ENABLE HUMAN INTERFACE"}
      </button>
      <span className="human-interface__privacy">PROCESSING STAYS IN THIS BROWSER</span>
      {active && speechSupported && (
        <div className="human-transcript" aria-live="polite">
          <span className="human-transcript__label">LIVE TRANSCRIPT</span>
          <span className="human-transcript__text">{transcript || "Listening for speech…"}</span>
        </div>
      )}
    </section>
  );
}
