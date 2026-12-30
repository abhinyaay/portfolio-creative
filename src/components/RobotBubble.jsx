import { useEffect, useState } from "react";
import { robotLines } from "../data/content";

/**
 * The robot's speech bubble. Clicking the bubble or the robot moves to the
 * next line. It is a real button, so it works from the keyboard too.
 */
export default function RobotBubble({ stage }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    const el = stage.current;
    const next = () => setI((n) => (n + 1) % robotLines.length);
    el.addEventListener("click", next); // bubble clicks arrive here as well
    return () => el.removeEventListener("click", next);
  }, [stage]);

  return (
    <button type="button" className="bubble glass" aria-live="polite">
      <span key={i}>{robotLines[i]}</span>
    </button>
  );
}
