"use client";

import { usePathname } from "next/navigation";
import Trineo from "./Trineo";
import { useNavidadActive } from "./useNavidadActive";
import { useIntroTerminada } from "./useIntroTerminada";

/**
 * Lo navideño que va en todo el sitio y no tiene un lugar fijo: el trineo de
 * Papá Noel (la primera visita del día, después de la intro si la hay).
 * El resto vive en su componente: cintillo (Navbar), título y fuegos (Hero),
 * cards (home), Rudolf (RussiaWidget) e intro (layout).
 */
export default function NavidadDecorations() {
  const navidad = useNavidadActive();
  const libre = useIntroTerminada();
  const pathname = usePathname() ?? "";
  if (!navidad || !libre) return null;
  if (["/admin", "/lab", "/demo"].some((p) => pathname.startsWith(p))) return null;
  return <Trineo />;
}
