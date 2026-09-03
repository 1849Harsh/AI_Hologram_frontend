import { useEffect, useState } from "react";
import { useInteractionSnapshot } from "../../interaction";

export function SpatialCursor() {
  const snapshot = useInteractionSnapshot();
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const isInteractive = Boolean(snapshot.hoveredObject);
  const isPressed = Boolean(snapshot.pressedObject);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      setPosition({ x: event.clientX, y: event.clientY });
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  return (
    <div
      className={`spatial-cursor${isInteractive ? " spatial-cursor--hover" : ""}${isPressed ? " spatial-cursor--press" : ""}`}
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
      aria-hidden="true"
    >
      <span className="spatial-cursor__dot" />
      <span className="spatial-cursor__ring" />
    </div>
  );
}
