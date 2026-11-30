"use client";

import { useEffect, useState } from "react";
import { isNavidadActive, PREVIEW_NAVIDAD_KEY } from "@/lib/navidad";

/**
 * Igual que useHalloweenActive: `false` en el servidor, se resuelve en el
 * cliente tras el montaje. Acepta `?navidad=1` para previsualizar antes de
 * fecha (queda en sessionStorage para que sobreviva la navegación).
 */
export function useNavidadActive(): boolean {
  const [active, setActive] = useState(false);
  useEffect(() => {
    let preview = false;
    try {
      const q = new URLSearchParams(window.location.search).get("navidad");
      if (q === "1") sessionStorage.setItem(PREVIEW_NAVIDAD_KEY, "1");
      if (q === "0") sessionStorage.removeItem(PREVIEW_NAVIDAD_KEY);
      preview = sessionStorage.getItem(PREVIEW_NAVIDAD_KEY) === "1";
    } catch {
      // sessionStorage bloqueado (modo privado, etc.): solo cuenta la fecha.
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActive(preview || isNavidadActive());
  }, []);
  return active;
}
