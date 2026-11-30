"use client";

import { useLayoutEffect, useState } from "react";
import { INTRO_NAVIDAD_KEY } from "@/lib/navidad";
import IntroStage from "@/components/halloween/intro/IntroStage";
import EscenaGlobo from "./EscenaGlobo";

/**
 * La escena toma el lugar de la tapa en el mismo cuadro. Si la tapa ya venció
 * (el chunk llegó tarde), no aparece encima de una web que ya se está usando.
 */
export default function IntroBola({ onDone }: { onDone: () => void }) {
  const [aTiempo] = useState(() => document.documentElement.classList.contains("nv-cover"));

  useLayoutEffect(() => {
    if (!aTiempo) {
      onDone();
      return;
    }
    try {
      localStorage.setItem(INTRO_NAVIDAD_KEY, "1");
    } catch {
      // noop
    }
    document.documentElement.classList.remove("nv-cover");
  }, [aTiempo, onDone]);

  return aTiempo ? <IntroStage label="Intro de Navidad" onDone={onDone} Escena={EscenaGlobo} /> : null;
}
