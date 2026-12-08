import type { Route, Stop, Vehicle } from "../types";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_SOCKET_URL ||
  "http://localhost:5003"
).replace(/\/$/, "");

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Backend request failed (${response.status}).`);
  }
  return response.json();
}

function normalizeRoute(route: any): Route {
  const routeCode = String(route.routeCode ?? route.code ?? route.id ?? "");
  const englishRouteNames: Record<string, string> = {
    R01: "On-Campus Loop",
    R02: "University–Train Station",
    R03: "University–Future Park",
  };

  return {
    id: String(route.id ?? routeCode),
    routeCode,
    name: englishRouteNames[String(route.id ?? routeCode)] ?? route.name ?? route.routeName ?? routeCode,
    active: route.status ? route.status === "active" : route.active !== false,
    color: typeof route.color === "string" ? route.color : "#4f46e5",
  };
}

function normalizeStop(routeStop: any, stopLookup?: Map<string, any>): Stop {
  const stop = routeStop?.stop ?? routeStop ?? {};
  const stopId = String(stop.id ?? routeStop?.stopId ?? routeStop?.id ?? "");
  const allStop = stopLookup?.get(stopId);
  const latitude = Number(
    routeStop?.lat ?? routeStop?.latitude ?? stop.lat ?? stop.latitude ?? allStop?.lat ?? allStop?.latitude ?? 0
  );
  const longitude = Number(
    routeStop?.lng ?? routeStop?.longitude ?? stop.lng ?? stop.longitude ?? allStop?.lng ?? allStop?.longitude ?? 0
  );

  return {
    id: stopId,
    name: stop.nameEn ?? stop.nameTh ?? stop.name ?? allStop?.nameEn ?? allStop?.nameTh ?? `Stop ${routeStop?.stopOrder ?? 1}`,
    nameTh: stop.nameTh ?? allStop?.nameTh ?? null,
    nameEn: stop.nameEn ?? allStop?.nameEn ?? null,
    latitude: Number.isFinite(latitude) ? latitude : 0,
    longitude: Number.isFinite(longitude) ? longitude : 0,
    sequence: routeStop?.stopOrder ?? stop.sequence ?? allStop?.sequence ?? null,
    stopOrder: routeStop?.stopOrder ?? stop.stopOrder ?? allStop?.stopOrder ?? null,
  };
}

export async function getRoutes(): Promise<Route[]> {
  const data = await request<unknown>("/api/routes");
  const routes = Array.isArray(data) ? data : (data as { data?: any[] }).data ?? [];
  return routes.map(normalizeRoute);
}

export async function getStops(routeId: string): Promise<Stop[]> {
  const allStopsData = await request<unknown>("/api/stops");
  const allStops = Array.isArray(allStopsData) ? allStopsData : (allStopsData as { data?: any[] }).data ?? [];
  const stopLookup = new Map(
    allStops.map((stop: any) => [
      String(stop.id ?? stop.stopId ?? ""),
      {
        latitude: Number(stop.lat ?? stop.latitude),
        longitude: Number(stop.lng ?? stop.longitude),
        nameTh: stop.nameTh ?? null,
        nameEn: stop.nameEn ?? stop.name ?? null,
      },
    ])
  );

  const data = await request<unknown>(`/api/route-stops?routeId=${encodeURIComponent(routeId)}`);
  const routeStops = Array.isArray(data) ? data : (data as { data?: any[] }).data ?? [];

  return [...routeStops]
    .map((routeStop: any) => {
      const stopId = String(routeStop?.stopId ?? routeStop?.stop?.id ?? routeStop?.id ?? "");
      const embeddedStop = routeStop?.stop ?? {};
      const lookup = stopLookup.get(stopId);

      return normalizeStop(routeStop, new Map([[stopId, {
        ...embeddedStop,
        lat: lookup?.latitude,
        lng: lookup?.longitude,
        nameTh: embeddedStop.nameTh ?? lookup?.nameTh,
        nameEn: embeddedStop.nameEn ?? lookup?.nameEn,
      }]]));
    })
    .sort((a, b) => (a.stopOrder ?? a.sequence ?? 0) - (b.stopOrder ?? b.sequence ?? 0));
}

export async function getRouteGeometry(routeId: string): Promise<[number, number][] | null> {
  try {
    const data = await request<unknown>(`/api/routes/${encodeURIComponent(routeId)}/geometry`);

    if (!data || typeof data !== "object") {
      return null;
    }

    const maybeGeoJson = data as {
      type?: string;
      geometry?: { coordinates?: [number, number][] };
      coordinates?: [number, number][];
    };

    const rawCoords = maybeGeoJson.geometry?.coordinates ?? maybeGeoJson.coordinates ?? null;
    if (!Array.isArray(rawCoords) || rawCoords.length === 0) {
      return null;
    }

    const normalized = rawCoords.map(([lng, lat]) => [Number(lat), Number(lng)] as [number, number]);
    return normalized.every(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng)) ? normalized : null;
  } catch {
    return null;
  }
}

export async function getVehicles(): Promise<Vehicle[]> {
  const data = await request<unknown>("/api/vehicles");
  const vehicles = Array.isArray(data) ? data : (data as { data?: any[] }).data ?? [];
  return vehicles.map(normalizeVehicle);
}

export function normalizeVehicle(vehicle: any): Vehicle {
  const latitude = vehicle.latitude ?? vehicle.lat;
  const longitude = vehicle.longitude ?? vehicle.lng;
  const routeId = vehicle.assignedRouteId ?? vehicle.routeId ?? vehicle.route_id ?? null;

  return {
    id: String(vehicle.id ?? vehicle.vehicleId ?? vehicle.vehicle_id ?? ""),
    name: vehicle.name ?? "Vehicle",
    type: vehicle.type ?? "bus",
    routeId: routeId != null ? String(routeId) : null,
    status: vehicle.status ?? "active",
    latitude: typeof latitude === "number" ? latitude : latitude != null ? Number(latitude) : null,
    longitude: typeof longitude === "number" ? longitude : longitude != null ? Number(longitude) : null,
    heading: typeof vehicle.heading === "number" ? vehicle.heading : vehicle.heading != null ? Number(vehicle.heading) : null,
    speed: typeof vehicle.speed === "number" ? vehicle.speed : vehicle.speed != null ? Number(vehicle.speed) : null,
    updatedAt: vehicle.updatedAt ?? vehicle.timestamp ?? vehicle.createdAt ?? null,
  };
}
