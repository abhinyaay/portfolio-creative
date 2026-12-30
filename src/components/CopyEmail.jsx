import { useEffect, useState } from "react";
import { profile } from "../data/content";

export default function CopyEmail() {
  const [label, setLabel] = useState("Copy email");

  useEffect(() => {
    if (label === "Copy email") return;
    const t = setTimeout(() => setLabel("Copy email"), 2400);
    return () => clearTimeout(t);
  }, [label]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setLabel("Copied");
    } catch {
      setLabel(profile.email); // clipboard blocked: show it so it can be selected
    }
  };

  return (
    <button type="button" className="copy-email glass" onClick={copy} aria-live="polite">
      {label}
    </button>
  );
}
