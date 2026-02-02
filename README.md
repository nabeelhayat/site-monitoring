# Site Power Monitoring Dashboard

A full-stack site power monitoring dashboard with real-time anomaly detection.

### Tech Stack

**Backend:**
- Node.js 20 + Express
- TypeScript
- PostgreSQL 16
- Winston (logging)
- Zod (validation)

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- Recharts (visualization)
- Tailwind CSS (styling)
- Axios (API client)

**Infrastructure:**
- Docker + Docker Compose

### Prerequisites

- Node.js 20+
- PostgreSQL 16+ (or use Docker)
- npm or yarn

### Option 1: Docker (Recommended)

```bash
# Clone and navigate to project
cd site-power-monitoring

# Start all services
docker-compose up -d

# Application will be available at:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:5000
```

### Option 2: Local Development

**Backend:**
```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Create PostgreSQL database
createdb power_monitoring

# Start development server
npm run dev
# Backend runs on http://localhost:5000
```

**Frontend:**
```bash
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
# Frontend runs on http://localhost:5173
```

## 📄 License

MIT License - See LICENSE file for details

## Author

**Nabeel Hayat**
