# 🐳 Docker Setup Guide

Complete Docker setup for Podium NIRD application.

## Quick Start

### 1. Prerequisites

- Docker Desktop installed
- Docker Compose installed (usually comes with Docker Desktop)

### 2. Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd ranking

# Create environment file
cp .docker-compose.env.example .env
# Edit .env and set your JWT_SECRET

# Start services (development mode)
docker-compose -f docker-compose.dev.yml up --build

# OR start in production mode
docker-compose up --build -d
```

### 3. Access Services

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017

### 4. Create Admin Account

Navigate to http://localhost:5173/register and create your first admin account.

## Docker Compose Files

### Development (`docker-compose.dev.yml`)
- Hot reload enabled
- Development dependencies included
- Volume mounts for live code updates

### Production (`docker-compose.yml`)
- Optimized builds
- Production dependencies only
- Runs in detached mode

## Services

### MongoDB
- Image: `mongo:7.0`
- Port: `27017`
- Data persisted in Docker volume

### Backend
- Node.js 18 Alpine
- Port: `5000`
- Auto-connects to MongoDB
- Health checks enabled

### Frontend
- Node.js 18 Alpine
- Port: `5173`
- Vite dev server with HMR

## Useful Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop services
docker-compose down

# Stop and remove volumes (clears database)
docker-compose down -v

# Rebuild services
docker-compose up --build

# Restart a service
docker-compose restart backend

# Execute command in container
docker-compose exec backend npm run seed
docker-compose exec mongodb mongosh

# View running containers
docker-compose ps
```

## Environment Variables

Create a `.env` file in the root directory:

```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

## Troubleshooting

### Port Already in Use
If ports 27017, 5000, or 5173 are already in use:

1. Stop the conflicting service
2. Or modify ports in `docker-compose.yml`:
   ```yaml
   ports:
     - "27018:27017"  # MongoDB
     - "5001:5000"     # Backend
     - "5174:5173"    # Frontend
   ```

### MongoDB Connection Issues
- Ensure MongoDB container is healthy: `docker-compose ps`
- Check MongoDB logs: `docker-compose logs mongodb`
- Wait for MongoDB to fully start (health check)

### Frontend Can't Connect to Backend
- Check backend is running: `docker-compose ps`
- Verify environment variables in frontend container
- Check CORS settings in backend

### Rebuild After Code Changes
```bash
# Rebuild specific service
docker-compose build backend
docker-compose up -d backend

# Rebuild all
docker-compose up --build
```

## Production Deployment

For production, use the production compose file:

```bash
docker-compose -f docker-compose.yml up -d --build
```

Make sure to:
1. Set strong `JWT_SECRET` in `.env`
2. Update `FRONTEND_URL` in backend environment
3. Use proper MongoDB connection string (Atlas recommended)
4. Enable HTTPS in production

## Data Persistence

MongoDB data is stored in Docker volumes:
- Development: `podium-nird_mongodb_data_dev`
- Production: `podium-nird_mongodb_data`

To backup:
```bash
docker-compose exec mongodb mongodump --out /data/backup
```

To restore:
```bash
docker-compose exec mongodb mongorestore /data/backup
```

