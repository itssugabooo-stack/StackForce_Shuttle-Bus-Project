import type { Route, Stop } from "../types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Backend request failed (${response.status}).`);
  }
  return response.json();
}

function toNumber(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function normalizeStop(raw: any): Stop {
  const nested = raw?.stop && typeof raw.stop === "object" ? raw.stop : {};
  const latitude = toNumber(raw?.latitude ?? raw?.lat ?? nested?.latitude ?? nested?.lat ?? 0);
  const longitude = toNumber(raw?.longitude ?? raw?.lng ?? nested?.longitude ?? nested?.lng ?? 0);
  const stopOrder = raw?.stopOrder ?? nested?.stopOrder ?? raw?.sequence ?? nested?.sequence ?? 0;

  return {
    id: raw?.id ?? raw?.stopId ?? nested?.id ?? nested?.stopId ?? 0,
    name: raw?.name ?? raw?.nameEn ?? nested?.name ?? nested?.nameEn ?? null,
    nameTh: raw?.nameTh ?? nested?.nameTh ?? null,
    nameEn: raw?.nameEn ?? nested?.nameEn ?? raw?.name ?? nested?.name ?? null,
    latitude,
    longitude,
    sequence: Number.isFinite(Number(raw?.sequence ?? nested?.sequence)) ? Number(raw?.sequence ?? nested?.sequence) : null,
    stopOrder: Number.isFinite(Number(stopOrder)) ? Number(stopOrder) : null,
    lat: latitude,
    lng: longitude,
  };
}

/*
 * These endpoints are intentionally isolated here.
 * If the backend team changes the final API contract, update this file
 * instead of changing the UI components.
 */
export async function getRoutes(): Promise<Route[]> {
  const data = await request<unknown>("/api/routes");
  const routes = Array.isArray(data) ? data : (data as { data?: Array<Record<string, unknown>> }).data ?? [];

  return routes.map((route: any) => ({
    id: route.id,
    routeCode: String(route.routeCode ?? route.code ?? route.id ?? ""),
    name: route.name ?? route.routeName ?? null,
    active: typeof route.active === "boolean" ? route.active : route.status === "active",
  }));
}

export async function getStops(routeId: string): Promise<Stop[]> {
  const data = await request<unknown>(`/api/routes/${encodeURIComponent(routeId)}/stops`);
  const stops = Array.isArray(data) ? data : (data as { data?: Array<Record<string, unknown>> }).data ?? [];

  return [...stops]
    .map((stop: any) => normalizeStop(stop))
    .sort((a, b) => (a.stopOrder ?? a.sequence ?? 0) - (b.stopOrder ?? b.sequence ?? 0));
}
