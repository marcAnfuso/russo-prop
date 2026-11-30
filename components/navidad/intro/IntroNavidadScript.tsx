import { INTRO_NAVIDAD_KEY, NAVIDAD_END, NAVIDAD_START, PREVIEW_NAVIDAD_KEY } from "@/lib/navidad";

/**
 * Decide antes del primer pintado si este visitante ve la bola de nieve, así
 * la web no se asoma ni un instante. Va primero en el <body>, como la de
 * Halloween.
 *
 * - `nv-cover`: tapa la web hasta que la escena esté lista. Si en 4 s no llegó
 *   (conexión lenta), se saca sola y esa visita entra directo, sin intro.
 * - `nv-intro`: dura toda la intro; el trineo y Rudolf esperan a que termine.
 *
 * Sólo en el home, una vez por dispositivo. `?intro=1` la fuerza.
 */
const CSS = `
html.nv-cover body{overflow:hidden}
html.nv-cover body::after{content:"";position:fixed;inset:0;z-index:199;background:#7a0d1c}
`;

const JS = `(function(){try{
var d=document.documentElement,n=Date.now(),s=location.search;
if(location.pathname!=="/")return;
var forzada=/[?&]intro=1(&|$)/.test(s);
var preview=/[?&]navidad=1(&|$)/.test(s)||sessionStorage.getItem("${PREVIEW_NAVIDAD_KEY}")==="1";
if(/[?&]navidad=0(&|$)/.test(s))preview=false;
if(!forzada&&((!preview&&(n<${NAVIDAD_START}||n>${NAVIDAD_END}))||localStorage.getItem("${INTRO_NAVIDAD_KEY}")||/bot|crawl|spider|lighthouse/i.test(navigator.userAgent)))return;
d.classList.add("nv-intro","nv-cover");
setTimeout(function(){if(d.classList.contains("nv-cover"))d.classList.remove("nv-intro","nv-cover")},4000);
}catch(e){}})()`;

export default function IntroNavidadScript() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <script dangerouslySetInnerHTML={{ __html: JS }} />
    </>
  );
}
