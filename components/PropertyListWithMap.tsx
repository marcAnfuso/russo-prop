"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Map, EyeOff, X, ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import FilterBar from "@/components/FilterBar";
import CrossOpSuggestion from "@/components/CrossOpSuggestion";
import PropertyCard from "@/components/PropertyCard";
import MiniAdorno from "@/components/navidad/MiniAdorno";
import PropertyQuickViewModal from "@/components/PropertyQuickViewModal";
import MapView from "@/components/MapView";
import SaveSearchAlert, { type AlertCriterion } from "@/components/SaveSearchAlert";
import type { Property } from "@/data/types";
import { filterStorageKey } from "@/lib/persisted-filters";

interface PropertyListWithMapProps {
  operationType: "venta" | "alquiler";
  /** Full inventory for the operation — filter + paginate client-side. */
  initialProperties: Property[];
  /** Kept for backwards compat; ignored now that we load everything upfront. */
  initialHasMore?: boolean;
  /** Kept for backwards compat; derived from initialProperties.length. */
  totalCount?: number | null;
}

const PAGE_SIZE = 20;

const pagerClass =
  "flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors";

export default function PropertyListWithMap({
  operationType,
  initialProperties,
}: PropertyListWithMapProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read initial filters from URL
  const initialPropertyType = searchParams.get("type") || "";
  const initialZonesParam = searchParams.get("zones");
  const initialZones = initialZonesParam ? initialZonesParam.split(",") : [];
  const initialQuery = searchParams.get("q") || "";

  // currentPage es derivado directamente del URL · single source of
  // truth, evita la race condition con el state local.
  const currentPage = useMemo(() => {
    const p = parseInt(searchParams.get("page") || "1", 10);
    return Number.isFinite(p) && p > 0 ? p - 1 : 0;
  }, [searchParams]);

  const storageKey = filterStorageKey(operationType);

  // Criterion para la alerta · construido desde la URL
  const alertCriterion: AlertCriterion = useMemo(() => {
    const c: AlertCriterion = { operation: operationType };
    if (initialPropertyType) {
      c.types = initialPropertyType.split(",").filter(Boolean);
    }
    if (initialZones.length > 0) c.zones = initialZones;
    return c;
  }, [operationType, initialPropertyType, initialZones]);

  const alertSummary = useMemo(() => {
    const parts: string[] = [];
    parts.push(operationType === "venta" ? "Venta" : "Alquiler");
    if (alertCriterion.types?.length) {
      parts.push(
        alertCriterion.types
          .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
          .join(" / ")
      );
    }
    if (alertCriterion.zones?.length) {
      parts.push(`en ${alertCriterion.zones.join(", ")}`);
    }
    return parts.join(" · ");
  }, [operationType, alertCriterion]);

  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [showMobileMap, setShowMobileMap] = useState(false);
  const [desktopMapVisible, setDesktopMapVisible] = useState(true);
  const [quickViewProperty, setQuickViewProperty] = useState<Property | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  // FilterBar sees the ENTIRE inventory so filters apply across all pages.
  const [filtered, setFiltered] = useState<Property[] | null>(null);
  const activeSet = filtered ?? initialProperties;
  const totalPages = Math.max(1, Math.ceil(activeSet.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages - 1);
  const pageStart = safePage * PAGE_SIZE;
  const visibleProperties = activeSet.slice(pageStart, pageStart + PAGE_SIZE);
  const showingFiltered =
    filtered !== null && filtered.length !== initialProperties.length;

  const handleFilterChange = useCallback((result: Property[]) => {
    setFiltered(result);
    // El reseteo de `?page` se hace en handleFilterStateChange cuando
    // detecta que el filtro principal cambió respecto al URL anterior.
  }, []);

  const handleFilterStateChange = useCallback(
    (filters: { propertyType?: string; zones: string[] }) => {
      const basePath = operationType === "alquiler" ? "/alquileres" : "/ventas";
      const currentSearch = new URLSearchParams(window.location.search);
      const params = new URLSearchParams();
      if (filters.propertyType) params.set("type", filters.propertyType);
      if (filters.zones.length > 0) {
        params.set("zones", filters.zones.join(","));
      }
      const currentQ = currentSearch.get("q");
      if (currentQ) params.set("q", currentQ);

      // Preservar `?page` SI los filtros principales no cambiaron
      // respecto al URL actual (mount inicial, re-render). Si cambiaron,
      // arrancamos de página 1 (no seteamos page · el usuario espera ver
      // los resultados desde el principio cuando aplica un filtro nuevo).
      const oldType = currentSearch.get("type") || "";
      const oldZones = currentSearch.get("zones") || "";
      const newType = filters.propertyType || "";
      const newZones = filters.zones.join(",");
      const filterUnchanged = oldType === newType && oldZones === newZones;
      if (filterUnchanged) {
        const currentPageParam = currentSearch.get("page");
        if (currentPageParam) params.set("page", currentPageParam);
      }

      const newUrl = params.toString() ? `${basePath}?${params.toString()}` : basePath;
      const currentUrl = window.location.pathname + window.location.search;
      if (currentUrl !== newUrl) {
        router.replace(newUrl);
      }
    },
    [router, operationType]
  );

  /**
   * href de una página del listado. Antes la paginación eran <button
   * onClick>, así que el HTML servido sólo exponía los 20 links de la
   * primera página y Google no tenía forma de llegar al resto del
   * catálogo (~750 fichas). Con <Link> son anchors de verdad y el
   * crawler puede caminar todas las páginas.
   */
  const pageHref = useCallback(
    (pageIndex: number) => {
      const params = new URLSearchParams(searchParams.toString());
      if (pageIndex === 0) params.delete("page");
      else params.set("page", String(pageIndex + 1));
      const basePath = operationType === "alquiler" ? "/alquileres" : "/ventas";
      const qs = params.toString();
      return qs ? `${basePath}?${qs}` : basePath;
    },
    [searchParams, operationType]
  );

  const mapProperties = useMemo(
    () =>
      activeSet.map((p) => ({
        id: p.id,
        title: p.title,
        price: p.price,
        priceOnRequest: p.priceOnRequest,
        currency: p.currency,
        address: p.address,
        location: p.location,
        images: p.images,
        operation: p.operation,
      })),
    [activeSet]
  );

  const mapCenter = useMemo<[number, number]>(() => {
    if (activeSet.length === 0) return [-34.6855, -58.5567];
    const avgLat = activeSet.reduce((s, p) => s + p.location.lat, 0) / activeSet.length;
    const avgLng = activeSet.reduce((s, p) => s + p.location.lng, 0) / activeSet.length;
    return [avgLat, avgLng];
  }, [activeSet]);

  return (
    <div className="min-h-screen bg-gray-50">
      <FilterBar
        properties={initialProperties}
        onFilterChange={handleFilterChange}
        onFilterStateChange={handleFilterStateChange}
        operationType={operationType}
        initialPropertyType={initialPropertyType}
        initialZones={initialZones}
        initialQuery={initialQuery}
        storageKey={storageKey}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          {/* Left: property list */}
          <div className={`w-full transition-[width] duration-300 ease-out ${desktopMapVisible ? "lg:w-[60%]" : "lg:w-full"}`}>
            {/* Title visible solo en mobile · en desktop ya se identifica
                la vista por el navbar marcado */}
            <div className="lg:hidden mb-3 flex items-center gap-2">
              <span className={`inline-block h-6 w-1 rounded-full ${operationType === "venta" ? "bg-magenta" : "bg-navy"}`} />
              <h1 className="font-display text-2xl font-bold text-navy">
                {operationType === "venta" ? "Propiedades en venta" : "Propiedades en alquiler"}
              </h1>
            </div>

            <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
              <div className="flex items-center gap-3 flex-wrap">
                <p className="text-sm text-gray-500">
                  {showingFiltered ? (
                    <>{activeSet.length} {activeSet.length === 1 ? "propiedad" : "propiedades"} · filtradas</>
                  ) : (
                    <>{activeSet.length} {activeSet.length === 1 ? "propiedad" : "propiedades"} en total</>
                  )}
                </p>
                <SaveSearchAlert
                  criterion={alertCriterion}
                  summary={alertSummary}
                />
              </div>

              {/* Desktop map toggle */}
              <button
                type="button"
                onClick={() => setDesktopMapVisible((v) => !v)}
                aria-pressed={desktopMapVisible}
                className={`hidden lg:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-[0.97] ${
                  desktopMapVisible
                    ? "border-gray-200 bg-white text-navy hover:border-navy-300 hover:bg-gray-50"
                    : "border-magenta bg-magenta-50 text-magenta shadow-sm"
                }`}
              >
                {desktopMapVisible ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Ocultar mapa
                  </>
                ) : (
                  <>
                    <Map className="h-3.5 w-3.5" />
                    Mostrar mapa
                  </>
                )}
              </button>
            </div>

            {visibleProperties.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="max-w-md">
                  <CrossOpSuggestion
                    currentOperation={operationType}
                    query={initialQuery}
                    propertyType={initialPropertyType}
                    zonesCsv={initialZones.join(",")}
                  />
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-magenta-50 text-magenta">
                    <SearchX className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-navy mb-2">
                    No encontramos lo que buscás
                  </h3>
                  <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                    Con los filtros actuales no hay propiedades para mostrar.
                    Probá ampliar la zona o quitar algún filtro — a veces lo
                    que buscás está a una cuadra.
                  </p>
                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        document.querySelector("[data-testid='filter-bar']")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="block w-full rounded-lg border-2 border-magenta px-4 py-2 text-sm font-semibold text-magenta hover:bg-magenta hover:text-white transition-colors"
                    >
                      Ajustar filtros
                    </button>
                    <a
                      href={`/${operationType === 'alquiler' ? 'alquileres' : 'ventas'}`}
                      className="block w-full rounded-lg border-2 border-navy px-4 py-2 text-sm font-semibold text-navy hover:bg-navy hover:text-white transition-colors"
                    >
                      Ver todas las propiedades
                    </a>
                    <a
                      href="/contacto"
                      className="block text-xs text-gray-400 hover:text-magenta transition-colors"
                    >
                      ¿No encontrás lo que necesitás? Contactanos
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <CrossOpSuggestion
                  variant="banner"
                  currentOperation={operationType}
                  query={initialQuery}
                  propertyType={initialPropertyType}
                  zonesCsv={initialZones.join(",")}
                />
                <div
                  className={
                    desktopMapVisible
                      ? "flex flex-col gap-4"
                      : "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
                  }
                >
                  {visibleProperties.map((property, i) => (
                    <div key={property.id} className="relative h-full">
                      <PropertyCard
                        property={property}
                        compact={!desktopMapVisible}
                        onHover={setHighlightedId}
                        onQuickView={(prop) => {
                          setQuickViewProperty(prop);
                          setIsQuickViewOpen(true);
                        }}
                      />
                      {/* Navidad: adornito en una esquina libre (en lista, arriba a la
                          derecha sobre el precio; en grilla, abajo a la derecha). */}
                      {desktopMapVisible ? (
                        <MiniAdorno i={i} colgar className="-top-3 right-6" />
                      ) : (
                        <MiniAdorno i={i} className="-bottom-2 -right-2" />
                      )}
                    </div>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    {safePage === 0 ? (
                      <span className={`${pagerClass} opacity-40`}>
                        <ChevronLeft className="h-4 w-4" /> Anterior
                      </span>
                    ) : (
                      <Link href={pageHref(safePage - 1)} className={pagerClass}>
                        <ChevronLeft className="h-4 w-4" /> Anterior
                      </Link>
                    )}

                    <span className="text-sm text-gray-600 px-2 tabular-nums">
                      Página {safePage + 1} de {totalPages}
                    </span>

                    {safePage >= totalPages - 1 ? (
                      <span className={`${pagerClass} opacity-40`}>
                        Siguiente <ChevronRight className="h-4 w-4" />
                      </span>
                    ) : (
                      <Link href={pageHref(safePage + 1)} className={pagerClass}>
                        Siguiente <ChevronRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right: sticky map (desktop) */}
          <div className={`hidden lg:block lg:w-[40%] transition-all duration-300 ease-out ${desktopMapVisible ? "opacity-100" : "lg:hidden opacity-0"}`}>
            <div className="sticky top-[140px] h-[calc(100vh-160px)] rounded-xl overflow-hidden shadow-md">
              <MapView
                properties={mapProperties}
                highlightedId={highlightedId}
                center={mapCenter}
                zoom={13}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: floating "Ver mapa" button */}
      <button
        type="button"
        onClick={() => setShowMobileMap(true)}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full bg-magenta px-5 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 lg:hidden"
      >
        <Map className="h-4 w-4" />
        Ver mapa
      </button>

      {/* Mobile: fullscreen map overlay */}
      {showMobileMap && (
        <div className="fixed inset-0 z-50 bg-white lg:hidden">
          <button
            type="button"
            onClick={() => setShowMobileMap(false)}
            className="absolute top-4 right-4 z-[60] flex items-center justify-center rounded-full bg-white p-2 shadow-lg"
            aria-label="Cerrar mapa"
          >
            <X className="h-5 w-5 text-navy" />
          </button>
          <MapView
            properties={mapProperties}
            highlightedId={highlightedId}
            center={mapCenter}
            zoom={13}
            className="h-full w-full"
          />
        </div>
      )}

      {/* Quick View Modal */}
      <PropertyQuickViewModal
        property={quickViewProperty}
        isOpen={isQuickViewOpen}
        onClose={() => {
          setIsQuickViewOpen(false);
          setQuickViewProperty(null);
        }}
      />
    </div>
  );
}
