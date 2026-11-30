"use client";

import { useEffect, useState } from "react";

/**
 * `true` cuando no hay intro de la bola de nieve en pantalla (o nunca la hubo
 * en esta visita). Mira la marca que IntroNavidadScript pone en <html>, así
 * funciona aunque la intro se saltee, termine o venza por conexión lenta.
 */
export function useIntroTerminada() {
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const d = document.documentElement;
    const libre = () => !d.classList.contains("nv-intro") && !d.classList.contains("nv-cover");
    if (libre()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setListo(true);
      return;
    }
    const mo = new MutationObserver(() => {
      if (libre()) {
        setListo(true);
        mo.disconnect();
      }
    });
    mo.observe(d, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return listo;
}
