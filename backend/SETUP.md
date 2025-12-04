# Backend Setup Guide

## Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/podium-nird
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/podium-nird
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**Important**: 
- Change `JWT_SECRET` to a strong random string (at least 32 characters) in production
- Update `FRONTEND_URL` to your production frontend URL when deploying

## Installation

```bash
npm install
```

## Seed Admin User

```bash
npm run seed
```

This creates a default admin user:
- Username: `admin`
- Password: `admin123`

To use custom credentials:
```bash
ADMIN_USERNAME=myadmin ADMIN_PASSWORD=mypassword npm run seed
```

## Running

Development (with auto-reload):
```bash
npm run dev
```

Production:
```bash
npm start
```

## MongoDB Setup

### Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/podium-nird`

### MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

