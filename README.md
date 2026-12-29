# VoltRoute — EV Charging Reliability & Range Anxiety Planner

EV drivers don't just suffer from **range anxiety** — they suffer from **charger anxiety**: arriving at 12% battery only to discover an offline DC gun, an incompatible plug, or a 45-minute queue.

**VoltRoute** is an interactive EV trip planner that adjusts range for real-world driving physics, scores every charger on reliability, automatically pairs every primary stop with a compatible backup charger, and lets you **simulate live outages** with instant auto-rerouting.

> **Transparency Note:** Station uptime, stall availability, and wait times are labeled **Simulated Live Telemetry** using seeded Indian highway corridor datasets. No paid API keys are required.

---

## Key Features

1. **EV Vehicle & Real-World Range Engine (`src/utils/rangeEngine.ts`)**
   - Includes EV cars (**Tata Nexon.ev LR**, **MG ZS EV**, **Hyundai Ioniq 5**, **Mahindra BE 6**, **Tesla Model 3 LR**) and an e-scooter (**Ather 450X**).
   - Adjusts claimed vs. real-world range using transparent percentage impacts for driving speed (Eco / Normal / Fast), AC load, cabin passenger/cargo weight, weather/temperature (Cool / Hot / Rain), and highway elevation gain.
   - Handles edge cases like **connector mismatches** (CCS2 vs. Ather Grid) and **insufficient range alerts**.

2. **Interactive Corridor & Charger Map (Leaflet + CartoDB Dark Matter / OSM)**
   - Four pre-seeded highway corridors: **Bengaluru → Mysuru**, **Mumbai → Pune** (Khandala Ghat climb), **Delhi → Jaipur**, and **Chennai → Pondicherry**.
   - Color-coded pins displaying live **Reliability Scores (0–100)**, thick primary stop rings, and dashed cyan backup fail-safe links.
   - Zero API keys required — toggle between CartoDB Dark Matter and OpenStreetMap tiles.

3. **Smart Stop Selection + Automatic Backup Fail-Safe**
   - Plans stops so battery SoC stays above the driver's chosen safety buffer.
   - Pairs every primary charging stop with a compatible nearby **Backup Charger**, displaying extra detour distance and minutes.

4. **One-Click "Simulate Outage" Demo Mode**
   - Click **Simulate Outage** on any planned stop or station card.
   - VoltRoute immediately marks the station offline, fires a live alert toast, **auto-reroutes** to the compatible backup charger, and recalculates trip distance, time, cost, confidence score, and the battery SoC curve.
   - Restore individual chargers or click **Reset Simulation** anytime.

5. **Interactive Battery SoC & Elevation Chart (Recharts)**
   - Visualizes battery percentage across trip distance with charging stop ramps, minimum safety buffer threshold, and toggleable elevation profile overlay.

6. **Crowdsourced Station Check-Ins & Local Persistence**
   - Submit live reports (**Working Fast**, **Slow Speed**, **Long Queue**, **Offline**) with optional notes.
   - Immediately updates station reliability score, status, "Last verified" timestamp, and activity feed — persisted in `localStorage`.
   - Save and reload favorite trip configurations in `localStorage`.

---

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4
- **Maps:** Leaflet & React-Leaflet (CartoDB Dark Matter / OpenStreetMap tiles)
- **Charts:** Recharts
- **Icons:** Lucide React
- **Persistence:** Client-side state + `localStorage`

---

## How the Reliability & Range Engine Works

- **Adjusted Range:**
  `effectiveRange = (batteryKwh × 1000 / realEfficiencyWhKm) × (1 + speedImpact + acImpact + loadImpact + weatherImpact + terrainImpact)`
- **Stop Scoring:** Compatible, online chargers ahead within safe reach are scored by status bonus, reliability score (0–100), charging speed (kW), wait time penalty, detour distance penalty, and route progress.
- **Backup Pairing:** For every selected primary stop, the engine finds the highest-scoring compatible station within ±32 km along the corridor and links it visually as a dashed cyan fail-safe.
- **Charging Taper:** Estimates charging time using `min(vehicleMaxKw, stationMaxKw)` with a realistic DC fast-charge taper above 65–80% SoC.

---

## Local Setup

```bash
git clone <YOUR_REPO_URL>
cd voltroute
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
src/
├── types/ev.ts                 # Shared TypeScript interfaces
├── data/
│   ├── vehicles.ts             # Preset EV cars & e-scooter specs
│   └── corridors.ts            # 4 highway corridors, elevation & stations
├── utils/rangeEngine.ts        # Range math, stop planner, backup & reroute engine
├── components/
│   ├── HeaderStats.tsx         # Brand header & live KPI strip
│   ├── Sidebar.tsx             # Trip controls, range calculator, saved trips
│   ├── RouteMap.tsx            # Interactive Leaflet map & backup links
│   ├── StationDrawer.tsx       # Rich station detail overlay
│   ├── SoCChart.tsx            # Recharts battery SoC & elevation curve
│   ├── ItineraryList.tsx       # Stop-by-stop timeline & outage button
│   └── ReportModal.tsx         # Crowdsourced check-in modal
└── App.tsx                     # Root cockpit layout & localStorage sync
```

---

## Future Roadmap

- Live OCPP / CPO API ingestion (Tata Power EZ, Zeon, Statiq, ChargeZone)
- Real-time route geometry from OSRM / OpenRouteService with traffic-aware ETA
- Push notifications for proactive rerouting while driving
- Android Auto & Apple CarPlay companion dashboard
- Community verification karma & photo uploads for station check-ins
