/**
 * Flag temporal de Navidad 2026.
 *
 * Prende la decoración navideña (cintillo con cuenta regresiva al brindis,
 * guirnalda de pino y botita en el título del Hero, fuegos al tocar el cielo,
 * cards del home decoradas, trineo una vez por día, Rudolf en lugar de Russia
 * y la intro de la bola de nieve una vez por dispositivo) desde la noche del
 * lunes 30/11 hasta el final de Reyes (6/1). Se apaga sola.
 *
 * Para verlo antes de la fecha (en local o en producción) agregá
 * `?navidad=1` a cualquier URL: queda prendido en esa pestaña mientras se
 * navega. `?navidad=0` lo vuelve a apagar. En el home, `?intro=1` fuerza la
 * intro.
 */
export const NAVIDAD_START = new Date("2026-11-30T20:00:00-03:00").getTime();
export const NAVIDAD_END = new Date("2027-01-06T23:59:59-03:00").getTime();

/** Intro de la bola de nieve: una vez por dispositivo en toda la temporada. */
export const INTRO_NAVIDAD_KEY = "russo_navidad_intro_vista";
export const PREVIEW_NAVIDAD_KEY = "russo_navidad_preview";

export function isNavidadActive(now: number = Date.now()): boolean {
  return now >= NAVIDAD_START && now <= NAVIDAD_END;
}
