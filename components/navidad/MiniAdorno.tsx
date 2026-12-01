"use client";

import { useNavidadActive } from "./useNavidadActive";

/**
 * Adornito navideño chiquito para las tarjetas de los listados (ventas,
 * alquileres, emprendimientos, barrios). Sólo se ve en temporada.
 *
 * Va con posición absoluta en una esquina libre de la tarjeta (`className`).
 * El tipo rota con `i` para que la lista no quede repetida; algunos lugares
 * quedan vacíos a propósito, para que no se recargue.
 * Con `colgar` puede salir una bolita colgando (si la esquina es de arriba).
 */
type Tipo = "acebo" | "mono" | "bola" | null;

const ROTACION_ARRIBA: Tipo[] = ["acebo", "bola", null, "mono", null];
const ROTACION_ABAJO: Tipo[] = ["acebo", "mono", null, "acebo", null];

export default function MiniAdorno({ i = 0, className = "", colgar = false }: { i?: number; className?: string; colgar?: boolean }) {
  const navidad = useNavidadActive();
  if (!navidad) return null;
  const rot = colgar ? ROTACION_ARRIBA : ROTACION_ABAJO;
  const tipo = rot[i % rot.length];
  if (!tipo) return null;
  return (
    <span aria-hidden="true" className={`mini-adorno pointer-events-none absolute z-20 block ${className}`}>
      {tipo === "acebo" && <Acebo />}
      {tipo === "mono" && <Mono />}
      {tipo === "bola" && <Bola />}
      <style jsx>{`
        .mini-adorno { animation: mini-adorno-entra 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        @keyframes mini-adorno-entra { from { transform: scale(0.4); opacity: 0; } to { transform: none; opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { .mini-adorno { animation: none; } }
      `}</style>
    </span>
  );
}

function Acebo() {
  return (
    <svg viewBox="0 0 56 44" className="block h-7 w-9 drop-shadow-[0_2px_2px_rgba(0,0,0,0.2)]">
      <path d="M28 26 C 22 18, 10 18, 4 12 C 8 12, 8 8, 6 5 C 10 7, 13 5, 14 2 C 16 6, 20 6, 22 4 C 22 9, 26 11, 28 10 C 26 14, 27 20, 28 26 Z" fill="#15803d" />
      <path d="M30 26 C 34 18, 44 12, 52 8 C 50 12, 52 15, 54 17 C 50 17, 48 20, 48 23 C 45 20, 41 21, 39 23 C 40 19, 36 17, 34 18 C 34 22, 32 24, 30 26 Z" fill="#16a34a" />
      <circle cx="27" cy="29" r="5" fill="#dc2626" />
      <circle cx="33" cy="31" r="4.5" fill="#b91c1c" />
      <circle cx="29" cy="35" r="4.5" fill="#ef4444" />
      <circle cx="25.5" cy="27.5" r="1.4" fill="#fff" opacity="0.8" />
    </svg>
  );
}

function Mono() {
  return (
    <svg viewBox="0 0 48 40" className="block h-6 w-7 drop-shadow-[0_2px_2px_rgba(0,0,0,0.2)]">
      <path d="M22 22 L 13 38 L 18 36 L 20 40 L 25 24 Z" fill="#b91c1c" />
      <path d="M26 22 L 33 38 L 28 36.5 L 26.5 40 L 23 24 Z" fill="#c81e2c" />
      <path d="M24 20 C 14 6, 2 8, 4 17 C 6 26, 18 24, 24 20 Z" fill="#dc2626" />
      <path d="M24 20 C 34 6, 46 8, 44 17 C 42 26, 30 24, 24 20 Z" fill="#dc2626" />
      <rect x="19.5" y="15.5" width="9" height="9" rx="3" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
    </svg>
  );
}

function Bola() {
  return (
    <span className="mini-bola flex flex-col items-center">
      <span className="block h-4 w-px bg-amber-400" />
      <svg viewBox="0 0 24 28" className="-mt-px block h-5 w-4 drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]">
        <rect x="9" y="0" width="6" height="5" rx="1" fill="#d4a017" />
        <circle cx="12" cy="16" r="11" fill="#dc2626" />
        <path d="M2.5 13 Q 12 18, 21.5 13" stroke="#fde68a" strokeWidth="1.6" fill="none" opacity="0.85" />
        <ellipse cx="8" cy="11" rx="3" ry="2.2" fill="#fff" opacity="0.75" />
      </svg>
      <style jsx>{`
        .mini-bola { transform-origin: 50% 0; animation: mini-bola 3s ease-in-out infinite; }
        @keyframes mini-bola { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(6deg); } }
        @media (prefers-reduced-motion: reduce) { .mini-bola { animation: none; } }
      `}</style>
    </span>
  );
}
