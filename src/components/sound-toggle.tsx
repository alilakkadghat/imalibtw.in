import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import {
  initGlobalSoundListener,
  isSoundEnabled,
  setSoundEnabled,
} from "@/lib/sound";

export function SoundToggle() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(isSoundEnabled());
    initGlobalSoundListener();
  }, []);

  const toggleSound = () => {
    const next = !enabled;
    setEnabled(next);
    setSoundEnabled(next);
  };

  return (
    <button
      type="button"
      data-sound-toggle="true"
      onClick={toggleSound}
      className={`border-2 border-foreground p-1.5 shadow-[2px_2px_0px_0px_var(--foreground)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_0px_var(--foreground)] active:translate-x-0 active:translate-y-0 active:shadow-none transition-all size-9 flex items-center justify-center rounded-none cursor-pointer ${
        enabled
          ? "bg-[#ff6633] text-black"
          : "bg-card text-foreground hover:bg-foreground hover:text-background"
      }`}
      aria-label={enabled ? "Mute tactile UI sounds" : "Enable tactile UI sounds"}
      aria-pressed={enabled}
      title={enabled ? "Tactile sounds: ON" : "Tactile sounds: OFF"}
    >
      {enabled ? (
        <Volume2 className="h-[1.1rem] w-[1.1rem]" />
      ) : (
        <VolumeX className="h-[1.1rem] w-[1.1rem]" />
      )}
    </button>
  );
}
