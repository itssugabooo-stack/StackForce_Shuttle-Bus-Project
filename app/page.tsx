"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { io } from "socket.io-client";
import { getRoutes, getRouteGeometry, getStops, getVehicles, normalizeVehicle } from "../lib/api";
import type { Route, Stop, Vehicle } from "../types";

const ShuttleMap = dynamic(() => import("../components/ShuttleMap"), { ssr: false });

const SOCKET_URL = (
  process.env.NEXT_PUBLIC_SOCKET_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:5003"
).replace(/\/$/, "");

export default function Home() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [stops, setStops] = useState<Stop[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [routeGeometry, setRouteGeometry] = useState<[number, number][] | null>(null);
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const [loadingStops, setLoadingStops] = useState(false);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState<"en" | "th">("en");

  useEffect(() => {
    getRoutes()
      .then((data) => {
        setRoutes(data);
        if (data.length) setSelectedRouteId(String(data[0].id));
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Unable to load routes."))
      .finally(() => setLoadingRoutes(false));
  }, []);

  useEffect(() => {
    getVehicles()
      .then(setVehicles)
      .catch((e) => setError((prev) => prev || (e instanceof Error ? e.message : "Unable to load vehicles.")));
  }, []);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });

    socket.on("connect", () => {
      if (selectedRouteId) socket.emit("join-route", selectedRouteId);
    });

    socket.on("vehicles", (payload: unknown) => {
      const vehicles = Array.isArray(payload) ? payload.map(normalizeVehicle) : [];
      setVehicles(vehicles);
    });

    socket.on(
      "vehicle:location",
      (payload: unknown) => {
        if (!payload || typeof payload !== "object") return;

        const data = payload as Record<string, unknown> & { vehicleId?: string };
        if (typeof data.id === "undefined" && typeof data.vehicleId === "undefined") return;

        const nextVehicle = normalizeVehicle(payload);

        setVehicles((prev) => {
          const existingIndex = prev.findIndex((vehicle) => String(vehicle.id) === String(nextVehicle.id));
          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = nextVehicle;
            return updated;
          }

          return [...prev, nextVehicle];
        });
      }
    );

    return () => {
      socket.disconnect();
    };
  }, [selectedRouteId]);

  useEffect(() => {
    if (!selectedRouteId) {
      setStops([]);
      setRouteGeometry(null);
      return;
    }

    setLoadingStops(true);
    setError("");

    Promise.all([getStops(selectedRouteId), getRouteGeometry(selectedRouteId)])
      .then(([nextStops, nextGeometry]) => {
        setStops(nextStops);
        setRouteGeometry(nextGeometry);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Unable to load route details."))
      .finally(() => setLoadingStops(false));
  }, [selectedRouteId]);

  const selectedRoute = useMemo(
    () => routes.find((route) => String(route.id) === selectedRouteId),
    [routes, selectedRouteId]
  );

  const filteredVehicles = useMemo(
    () => vehicles.filter((vehicle) => !selectedRouteId || !vehicle.routeId || String(vehicle.routeId) === selectedRouteId),
    [selectedRouteId, vehicles]
  );

  const activeVehicles = filteredVehicles.filter(
    (vehicle) => typeof vehicle.latitude === "number" && typeof vehicle.longitude === "number"
  ).length;

  const thaiRouteNames: Record<string, string> = {
    R1: "รอบมหาวิทยาลัย",
    R01: "วนภายในมหาลัย",
    R02: "สถานีรถไฟ-มหาลัย",
    R03: "มหาลัย-ฟิวเจอร์",
  };

  const englishRouteNames: Record<string, string> = {
    R1: "Main Campus Loop",
    R01: "On-Campus Loop",
    R02: "University–Train Station",
    R03: "University–Future Park",
  };

  const text = language === "en"
    ? {
        publicWeb: "Public Web",
        live: "Live tracking",
        routes: "routes",
        selectRoute: "Select route",
        loadingRoutes: "Loading routes…",
        noRoutes: "No routes available",
        selectedRoute: "Selected route",
        stops: "Stops",
        orderedStops: "Ordered along the route",
        vehicles: "Vehicles",
        reporting: "Currently reporting location",
        routeDetails: "Route details",
        noRoute: "No route selected",
        stopsBackend: "Stops are displayed in the backend order for the selected route.",
        chooseRoute: "Choose a route to load its stops and live vehicle context.",
        active: "active",
        noVehicles: "No vehicles are reporting for this route.",
        speed: "Speed",
        heading: "Heading",
        location: "Location",
        updated: "Updated",
        loading: "Loading…",
        noStops: "No stops are available for this route.",
        mapView: "Map view",
        routeMap: "Route map",
        route: "route",
        stop: "Stop",
        routeStop: "Route stop",
        vehicle: "Vehicle",
        stopList: "Stop list",
        routeOverview: "Route overview",
        and: "and",
        liveCampusMovement: "live campus movement",
        trackStops: "Track stops",
        viewRoutePaths: "view route paths",
        monitorShuttlePositions: "monitor shuttle positions",
        inRealTime: "in real time",
      }
    : {
        publicWeb: "เว็บสาธารณะ",
        live: "ติดตามสด",
        routes: "เส้นทาง",
        selectRoute: "เลือกเส้นทาง",
        loadingRoutes: "กำลังโหลดเส้นทาง…",
        noRoutes: "ไม่มีเส้นทาง",
        selectedRoute: "เส้นทางที่เลือก",
        stops: "จุดจอด",
        orderedStops: "เรียงตามลำดับบนเส้นทาง",
        vehicles: "รถโดยสาร",
        reporting: "รถที่กำลังรายงานตำแหน่ง",
        routeDetails: "รายละเอียดเส้นทาง",
        noRoute: "ไม่ได้เลือกเส้นทาง",
        stopsBackend: "จุดจอดแสดงตามลำดับที่ได้รับจากระบบหลังบ้าน",
        chooseRoute: "เลือกเส้นทางเพื่อดูจุดจอดและรถโดยสารที่ใช้งานอยู่",
        active: "ใช้งานอยู่",
        noVehicles: "ไม่มีรถโดยสารที่รายงานเส้นทางนี้",
        speed: "ความเร็ว",
        heading: "ทิศทาง",
        location: "ตำแหน่ง",
        updated: "อัปเดต",
        loading: "กำลังโหลด…",
        noStops: "ไม่มีจุดจอดสำหรับเส้นทางนี้",
        mapView: "แผนที่",
        routeMap: "แผนที่เส้นทาง",
        route: "เส้นทาง",
        stop: "จุดจอด",
        routeStop: "จุดจอดบนเส้นทาง",
        vehicle: "รถโดยสาร",
        stopList: "รายการจุดจอด",
        routeOverview: "ภาพรวมเส้นทาง",
        and: "และ",
        liveCampusMovement: "การเคลื่อนที่ภายในมหาวิทยาลัยแบบสด",
        trackStops: "ติดตามจุดจอด",
        viewRoutePaths: "ดูเส้นทาง",
        monitorShuttlePositions: "ตรวจสอบตำแหน่งรถโดยสาร",
        inRealTime: "แบบเรียลไทม์",
      };

  const getRouteName = (route: Route) => {
    const routeId = String(route.id);
    return language === "th"
      ? thaiRouteNames[routeId] ?? route.name ?? route.routeCode
      : englishRouteNames[routeId] ?? route.name ?? route.routeCode;
  };

  const getStopName = (stop: Stop) => language === "th"
    ? stop.nameTh ?? stop.nameEn ?? stop.name
    : stop.nameEn ?? stop.nameTh ?? stop.name;

  return (
    <main className="page-shell">
      <header className="hero-bar">
        <div className="brand-block">
          <div className="brand-mark">
            <img src="/RSULogo.png" alt="Rangsit University" />
          </div>
          <div>
            <p className="eyebrow">{text.publicWeb}</p>
            <h1>{language === "en" ? "Shuttle Tracker" : "ระบบติดตามรถรับส่ง"}</h1>
          </div>
        </div>

        <div className="status-row">
          <span className="status-pill live">● {text.live}</span>
          <span className="status-pill subtle">{routes.length} {text.routes}</span>
          <div className="language-toggle" aria-label="Select language">
            <button
              type="button"
              className={language === "en" ? "active" : ""}
              onClick={() => setLanguage("en")}
              aria-pressed={language === "en"}
            >
              EN
            </button>
            <button
              type="button"
              className={language === "th" ? "active" : ""}
              onClick={() => setLanguage("th")}
              aria-pressed={language === "th"}
            >
              ไทย
            </button>
          </div>
        </div>
      </header>

      <section className="hero-panel card">
        <div className="hero-copy">
          <p className="eyebrow">Rangsit University</p>
          <h2>{text.routeOverview} {text.and} {text.liveCampusMovement}</h2>
          <p className="subtitle">{text.trackStops}, {text.viewRoutePaths}, {text.and} {text.monitorShuttlePositions} {text.inRealTime}.</p>
        </div>

        <div className="control-panel">
          <label htmlFor="route">{text.selectRoute}</label>
          <select
            id="route"
            value={selectedRouteId}
            onChange={(e) => setSelectedRouteId(e.target.value)}
            disabled={loadingRoutes || routes.length === 0}
          >
            {loadingRoutes && <option>{text.loadingRoutes}</option>}
            {!loadingRoutes && routes.length === 0 && <option>{text.noRoutes}</option>}
            {routes.map((route) => (
              <option key={route.id} value={route.id}>
                {getRouteName(route)}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error && <div className="alert error">{error}</div>}

      <section className="info-row">
        <article className="metric-card card">
          <p className="eyebrow">{text.selectedRoute}</p>
          <h3>{selectedRoute ? getRouteName(selectedRoute) : "—"}</h3>
          <div className="metric-meta">
            {selectedRoute?.routeCode && (
              <span
                className="route-badge"
                style={{
                  background: selectedRoute.color ? `${selectedRoute.color}18` : undefined,
                  borderColor: selectedRoute.color ?? undefined,
                  color: selectedRoute.color ?? undefined,
                }}
              >
                {selectedRoute.routeCode}
              </span>
            )}
            {selectedRoute?.active !== false && <span className="online-dot">{text.active}</span>}
          </div>
        </article>

        <article className="metric-card card">
          <p className="eyebrow">{text.stops}</p>
          <h3>{stops.length}</h3>
          <small>{text.orderedStops}</small>
        </article>

        <article className="metric-card card">
          <p className="eyebrow">{text.vehicles}</p>
          <h3>{activeVehicles}</h3>
          <small>{text.reporting}</small>
        </article>
      </section>

      <section className="layout-grid">
        <aside className="left-panel">
          <article className="card info-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">{text.routeDetails}</p>
                <h2>{selectedRoute ? getRouteName(selectedRoute) : text.noRoute}</h2>
              </div>
            </div>
            <p className="muted">
              {selectedRoute
                ? text.stopsBackend
                : text.chooseRoute}
            </p>
          </article>

          <article className="card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">{text.vehicles}</p>
                <h2>{filteredVehicles.length} {text.active}</h2>
              </div>
            </div>

            {filteredVehicles.length === 0 ? (
              <div className="empty">{text.noVehicles}</div>
            ) : (
              <ul className="vehicle-list">
                {filteredVehicles.map((vehicle) => (
                  <li key={vehicle.id} className="vehicle-item">
                    <div className="vehicle-header">
                      <span className="vehicle-bus">🚌</span>
                      <div>
                        <strong>{vehicle.name || `Vehicle ${vehicle.id}`}</strong>
                        <span className="vehicle-id">#{vehicle.id}</span>
                      </div>
                    </div>

                    <div className="vehicle-meta">
                      <span className="vehicle-status">{vehicle.status ?? text.active}</span>
                      {vehicle.routeId && <span className="route-badge">{vehicle.routeId}</span>}
                    </div>

                    <div className="vehicle-details">
                      <span>{text.speed}: {vehicle.speed != null ? `${vehicle.speed} km/h` : "—"}</span>
                      <span>{text.heading}: {vehicle.heading != null ? `${vehicle.heading}°` : "—"}</span>
                      <span>
                        {text.location}: {vehicle.latitude != null && vehicle.longitude != null
                          ? `${vehicle.latitude.toFixed(5)}, ${vehicle.longitude.toFixed(5)}`
                          : "—"}
                      </span>
                      <span>{text.updated}: {vehicle.updatedAt ? new Date(vehicle.updatedAt).toLocaleTimeString() : "—"}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </article>

          <article className="card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">{text.stopList}</p>
                <h2>{stops.length} {text.stops}</h2>
              </div>
              {loadingStops && <span className="muted">{text.loading}</span>}
            </div>

            {!loadingStops && stops.length === 0 ? (
              <div className="empty">{text.noStops}</div>
            ) : (
              <ol className="stop-list">
                {stops.map((stop, index) => (
                  <li key={stop.id} className="stop-item">
                    <span className="stop-number">{stop.sequence ?? stop.stopOrder ?? index + 1}</span>
                    <div>
                      <strong>{getStopName(stop)}</strong>
                      {stop.nameTh && stop.nameEn && language === "en" && <span className="thai-name">{stop.nameTh}</span>}
                      <span className="coordinates">{stop.latitude.toFixed(5)}, {stop.longitude.toFixed(5)}</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </article>
        </aside>

        <article className="card map-card">
          <div className="section-heading map-header">
            <div>
              <p className="eyebrow">{text.mapView}</p>
              <h2>{selectedRoute ? `${getRouteName(selectedRoute)} ${text.route}` : text.routeMap}</h2>
            </div>
            <span className="legend-dot" style={{ background: selectedRoute?.color ?? "#4f46e5" }} />
          </div>
          {selectedRouteId && (
            <ShuttleMap
              stops={stops}
              vehicles={filteredVehicles}
              routeColor={selectedRoute?.color ?? "#4f46e5"}
              routeGeometry={routeGeometry}
            />
          )}
        </article>
      </section>
    </main>
  );
}
