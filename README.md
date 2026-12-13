# Ronquer

Run the streets. Own the map. Ronquer is a competitive territory-running app
where every step you take becomes land you own — until someone takes it back.

You run in the real world, your GPS path gets buffered into a zone on the map,
and that zone becomes your territory. Run through someone else's territory and
you take it. A leaderboard ranks players by total area owned.

## Stack

- **Backend:** Fastify + TypeScript, PostgreSQL + PostGIS (geospatial), JWT auth
- **Mobile:** React Native (Expo), expo-router, expo-location, react-native-maps, Zustand
- **Monorepo:** pnpm workspaces, shared TypeScript types in `packages/shared`

## Prerequisites

- Node 20+ and pnpm (`npm install -g pnpm`)
- Docker Desktop (for the PostGIS database)
- Expo Go app on your phone, or an iOS/Android simulator

## 1. Install

```bash
pnpm install
```

## 2. Start the database

Spins up PostgreSQL + PostGIS and loads the schema automatically:

```bash
pnpm db:up
```

(Stop it later with `pnpm db:down`.)

## 3. Start the backend

```bash
cp apps/backend/.env.example apps/backend/.env   # then edit if needed
pnpm dev:backend
```

Backend runs at http://localhost:3000. Check it: `curl http://localhost:3000/health`

## 4. Start the mobile app

```bash
cp apps/mobile/.env.example apps/mobile/.env
pnpm dev:mobile
```

**Important:** on a real phone, `localhost` points at the phone, not your Mac.
Set your Mac's LAN IP in `apps/mobile/.env`:

```
EXPO_PUBLIC_API_URL=http://192.168.1.42:3000   # your IP from: ipconfig getifaddr en0
```

Then scan the QR code with Expo Go.

## How it works

1. **Register / login** → JWT stored on the device (persists across restarts).
2. **Start a run** → the app streams GPS points to `POST /runs/point`.
3. **Stop** → `POST /runs/end` builds a PostGIS LineString and measures distance.
4. **Claim** → `POST /territory/claim` buffers the path into a polygon, deletes
   any overlapping enemy territory (logged in `territory_history`), and merges
   the zone into yours with `ST_Union`.
5. **Map** shows every player's territory; **leaderboard** ranks by area owned.

## API

| Method | Route | What it does |
|--------|-------|--------------|
| POST | `/auth/register` | Create account, returns JWT |
| POST | `/auth/login` | Log in, returns JWT |
| POST | `/runs/start` | Begin a run |
| POST | `/runs/point` | Add a GPS point |
| POST | `/runs/end` | Finish a run, build the path |
| POST | `/territory/claim` | Claim/steal territory from a run |
| GET  | `/territory` | All territories (GeoJSON) for the map |
| GET  | `/leaderboard` | Top players by area |

## Known next steps

- Auth routes currently trust `userId` in the request body; move to verifying
  the JWT on protected routes (the token is already sent on every request).
- Territory steal is all-or-nothing per claim; could use `ST_Difference` to
  carve out only the overlapping area.
- Add streaks, badges, and defending mechanics.
