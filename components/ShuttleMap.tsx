"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { useEffect, useState } from "react";
import type { Stop, Vehicle } from "../types";

const RSU_CAMPUS_CENTER: [number, number] = [14.0311, 100.6068];

const stopIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function createVehicleIcon(vehicle: Vehicle) {
  const heading = typeof vehicle.heading === "number" ? vehicle.heading : 0;
  const color = vehicle.routeId ? "#0f172a" : "#f97316";

  return L.divIcon({
    className: "bus-marker-icon",
    html: `
      <div style="
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: linear-gradient(135deg, #facc15 0%, #f97316 100%);
        border: 2px solid ${color};
        box-shadow: 0 4px 12px rgba(15,23,42,0.28);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        transform: rotate(${heading}deg);
        transform-origin: center center;
        user-select: none;
      ">🚌</div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -16],
  });
}

function FitBounds({ stops, routeGeometry }: { stops: Stop[]; routeGeometry?: [number, number][] | null }) {
  const map = useMap();

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    timeoutId = setTimeout(() => {
      if (!map || typeof map.fitBounds !== "function") return;

      if (routeGeometry && routeGeometry.length > 1) {
        map.invalidateSize({ pan: false });
        map.fitBounds(L.latLngBounds(routeGeometry), { padding: [40, 40], maxZoom: 14 });
        return;
      }

      if (stops.length === 0) {
        map.invalidateSize({ pan: false });
        map.setView(RSU_CAMPUS_CENTER, 14);
        return;
      }

      map.invalidateSize({ pan: false });
      map.fitBounds(L.latLngBounds(stops.map((stop) => [stop.latitude, stop.longitude])), {
        padding: [40, 40],
        maxZoom: 14,
      });
    }, 0);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [map, routeGeometry, stops]);

  return null;
}

function normalizeRouteGeometry(geometry?: [number, number][] | null): [number, number][] {
  if (!Array.isArray(geometry) || geometry.length === 0) return [];
  return geometry
    .map(([lat, lng]) => [Number(lat), Number(lng)] as [number, number])
    .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));
}

export default function ShuttleMap({
  stops,
  vehicles = [],
  routeColor = "#4f46e5",
  routeGeometry = null,
}: {
  stops: Stop[];
  vehicles?: Vehicle[];
  routeColor?: string;
  routeGeometry?: [number, number][] | null;
}) {
  const safeStops = stops.filter((stop) =>
    Number.isFinite(stop.latitude) &&
    Number.isFinite(stop.longitude) &&
    !(stop.latitude === 0 && stop.longitude === 0)
  );
  const [roadRoute, setRoadRoute] = useState<[number, number][]>([]);

  useEffect(() => {
    const backendGeometry = normalizeRouteGeometry(routeGeometry);
    if (backendGeometry.length > 1) {
      setRoadRoute(backendGeometry);
      return;
    }

    if (safeStops.length < 2) {
      setRoadRoute([]);
      return;
    }

    const controller = new AbortController();

    async function buildRoadRoute() {
      const loopStops = safeStops.length > 2
        ? [...safeStops, safeStops[0]]
        : safeStops;
      const coordinates = loopStops
        .map((stop) => `${stop.longitude},${stop.latitude}`)
        .join(";");

      try {
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=false&continue_straight=true`,
          { signal: controller.signal }
        );
        if (!response.ok) throw new Error("Road routing unavailable");

        const data = await response.json();
        const coordinatesFromRoad = data?.routes?.[0]?.geometry?.coordinates;
        if (!Array.isArray(coordinatesFromRoad)) throw new Error("Road geometry unavailable");

        const roadPositions = coordinatesFromRoad
          .map(([lng, lat]: [number, number]) => [Number(lat), Number(lng)] as [number, number])
          .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));
        setRoadRoute(roadPositions);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        const fallback = loopStops.map((stop) => [stop.latitude, stop.longitude] as [number, number]);
        setRoadRoute(fallback);
      }
    }

    buildRoadRoute();
    return () => controller.abort();
  }, [routeGeometry, stops]);

  const firstStop = safeStops[0];
  const center: [number, number] = firstStop
    ? [firstStop.latitude, firstStop.longitude]
    : RSU_CAMPUS_CENTER;

  const stopRoute = safeStops.map((stop) => [stop.latitude, stop.longitude] as [number, number]);
  const closedStopRoute = safeStops.length > 2 ? [...stopRoute, stopRoute[0]] : stopRoute;
  const routePositions = roadRoute.length > 1 ? roadRoute : closedStopRoute;
  const fitRoute = routePositions.length > 1 ? routePositions : safeStops;

  return (
    <div className="map-shell">
      <MapContainer
        center={center}
        zoom={15}
        scrollWheelZoom
        className="map-leaflet"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          noWrap
        />
        <FitBounds stops={safeStops} routeGeometry={Array.isArray(fitRoute) ? fitRoute as [number, number][] : null} />

        {routePositions.length > 1 && (
          <>
            <Polyline
              positions={routePositions}
              pathOptions={{ color: "#ffffff", weight: 10, opacity: 0.95, lineCap: "round", lineJoin: "round" }}
            />
            <Polyline
              positions={routePositions}
              pathOptions={{
                color: routeColor,
                weight: 7,
                opacity: 0.95,
                lineCap: "round",
                lineJoin: "round",
              }}
              className="animated-route-highlight"
            />
          </>
        )}

        {safeStops.map((stop, index) => (
          <Marker key={stop.id} position={[stop.latitude, stop.longitude]} icon={stopIcon}>
            <Popup>
              <strong>{stop.nameEn || stop.nameTh || stop.name || `Stop ${index + 1}`}</strong>
              <br />
              {stop.nameTh && stop.nameEn ? stop.nameTh : "Route stop"}
              <br />
              Stop {stop.stopOrder ?? stop.sequence ?? index + 1}
            </Popup>
          </Marker>
        ))}

        {vehicles
          .filter((vehicle) => typeof vehicle.latitude === "number" && typeof vehicle.longitude === "number")
          .map((vehicle) => (
            <Marker
              key={vehicle.id}
              position={[Number(vehicle.latitude), Number(vehicle.longitude)]}
              icon={createVehicleIcon(vehicle)}
            >
              <Popup>
                <strong>{vehicle.name ?? `Vehicle ${vehicle.id}`}</strong>
                <br />
                {vehicle.type ?? "bus"}
                <br />
                Route {vehicle.routeId ?? "—"}
                {typeof vehicle.speed === "number" && <><br />Speed: {vehicle.speed} km/h</>}
              </Popup>
            </Marker>
          ))}
      </MapContainer>
    </div>
  );
}
