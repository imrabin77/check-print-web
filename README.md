# Check Print Web

React frontend for the Check Print System.

## Tech Stack
- **Framework**: React 18
- **Build**: Vite 6
- **Routing**: React Router 6
- **HTTP**: Axios
- **Icons**: Lucide React
- **Dates**: date-fns

## Quick Start

```bash
# With Docker
docker compose up --build

# Without Docker
npm install
npm run dev
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | (empty — uses proxy) | Backend API base URL |

## Dev Proxy

In development, Vite proxies `/api/*` to `http://localhost:8000` so you don't need to set `VITE_API_URL`.

## Build

```bash
npm run build    # output: dist/
npm run preview  # serve production build locally
```
