"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { EVENTO_INTRO_FIN } from "@/components/navidad/useArranque";

// En un chunk aparte: quien no ve la intro no descarga GSAP ni la escena.
const IntroBola = dynamic(() => import("./IntroBola"), { ssr: false });

/**
 * Monta la bola de nieve sólo si IntroNavidadScript ya decidió que este
 * visitante la ve (la marca está en <html>). Al terminar avisa con
 * `russo:intro-fin` para que recién ahí pasen el trineo y aparezca Rudolf.
 */
export default function IntroNavidadHome() {
  const [activa, setActiva] = useState(false);

  useEffect(() => {
    if (!document.documentElement.classList.contains("nv-intro")) return;
    new Image().src = "/images/halloween/cartel-russo.webp";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiva(true);
  }, []);

  const onDone = useCallback(() => {
    document.documentElement.classList.remove("nv-intro", "nv-cover");
    setActiva(false);
    window.dispatchEvent(new Event(EVENTO_INTRO_FIN));
  }, []);

  return activa ? <IntroBola onDone={onDone} /> : null;
}
