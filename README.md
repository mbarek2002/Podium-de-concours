# 🏆 Podium NIRD – Gamified Leaderboard for Nuit de l'Info 2025

A full-stack real-time leaderboard application with gamification features, built for the Nuit de l'Info 2025 hackathon.

## ✨ Features

- **Real-time Updates**: Live leaderboard updates using Socket.io
- **Flexible Score Management**: 
  - Quick adjust buttons (-100, -50, -10, -5, -1, +1, +5, +10, +50, +100)
  - Custom score adjustment input
  - Direct score setting
  - Unlimited score values (no maximum limit)
- **Gamification**: 
  - Animated podium for top 3 teams with shimmer effects
  - Confetti animations when teams enter podium
  - Smooth animations on ranking changes
  - Progress bars for each team
  - Glass-morphism design effects
  - Gradient backgrounds and animations
- **Admin Dashboard**: Secure CRUD interface for managing teams and scores
- **Dark/Light Mode**: Toggle between themes with persistent preference
- **WCAG AA Compliant**: Accessible UI with proper ARIA labels and keyboard navigation
- **Auto-refresh**: No manual reloading needed
- **Docker Support**: Full containerization with docker-compose
- **Modern Design**: Beautiful gradients, glass effects, and smooth animations

## 🏗️ Architecture

- **Frontend**: React + Vite + TailwindCSS
- **State Management**: React Query + Zustand (if needed)
- **Real-time**: Socket.io Client
- **Backend**: Node.js + Express.js
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT tokens
- **Deployment Ready**: Vercel (Frontend) + Render/Railway (Backend)

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance like MongoDB Atlas)
- npm or yarn

## 🚀 Quick Start

### Option A: Docker (Recommended - Easiest)

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd ranking
   ```

2. **Create environment file:**
   ```bash
   cp .docker-compose.env.example .env
   # Edit .env and set your JWT_SECRET
   ```

3. **Start all services:**
   ```bash
   # For development (with hot reload)
   docker-compose -f docker-compose.dev.yml up --build
   
   # OR for production
   docker-compose up --build
   ```

4. **Access the application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000
   - MongoDB: localhost:27017

5. **Create admin account:**
   - Navigate to http://localhost:5173/register
   - Create your first admin account

6. **Stop services:**
   ```bash
   docker-compose down
   # Or for dev
   docker-compose -f docker-compose.dev.yml down
   ```

**Docker Commands:**
```bash
# View logs
docker-compose logs -f

# Restart a service
docker-compose restart backend

# Stop and remove volumes
docker-compose down -v
```

### Option B: Manual Setup

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd ranking
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/podium-nird
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/podium-nird
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**Important**: Change `JWT_SECRET` to a strong random string in production!

### 3. Create Admin Account

You have two options to create an admin account:

**Option A: Using the Registration Page (Recommended)**
1. Start the servers (see steps 4-6 below)
2. Navigate to `http://localhost:5173/register`
3. Fill in the registration form
4. If no admins exist, you can register without a key
5. If admins already exist, you'll need the registration key from your `.env` file

**Option B: Using the Seed Script**
```bash
npm run seed
```

Default credentials from seed:
- Username: `admin`
- Password: `admin123`

**⚠️ Change these credentials in production!**

You can also set custom credentials via environment variables:
```bash
ADMIN_USERNAME=myadmin ADMIN_PASSWORD=mypassword npm run seed
```

**Registration Key (Optional Security)**
To require a registration key for new admin accounts, add to `backend/.env`:
```env
REGISTRATION_KEY=your-secret-registration-key
```

### 4. Start Backend Server

```bash
npm run dev
# or
npm start
```

The backend will run on `http://localhost:5000`

### 5. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory (optional, defaults work for local dev):

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

### 6. Start Frontend Development Server

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## 📁 Project Structure

```
ranking/
├── backend/
│   ├── models/
│   │   ├── Team.js
│   │   └── User.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── teams.js
│   ├── middleware/
│   │   └── auth.js
│   ├── services/
│   │   └── socketService.js
│   ├── scripts/
│   │   └── seedAdmin.js
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Podium.jsx
│   │   │   ├── TeamCard.jsx
│   │   │   └── ThemeToggle.jsx
│   │   ├── pages/
│   │   │   ├── Leaderboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── contexts/
│   │   │   └── ThemeContext.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── socket.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `GET /auth/check` - Check if admin accounts exist (public)
- `POST /auth/register` - Create admin account (public, requires key if admins exist)
- `POST /auth/login` - Admin login (returns JWT token)

### Teams (Public)
- `GET /teams` - Get all teams sorted by score

### Teams (Admin Protected - requires JWT)
- `POST /teams` - Create a new team
- `PUT /teams/:id` - Update team (score, progress, name, logoUrl)
- `DELETE /teams/:id` - Delete a team

### Socket.io Events

**Client → Server:**
- Connect with optional `token` in auth for admin access

**Server → Client:**
- `teamsUpdated` - Full teams list update
- `teamUpdated` - Single team update
- `teamCreated` - New team created
- `teamDeleted` - Team deleted (contains `{ id }`)

## 🎮 Usage

### Public Leaderboard

1. Navigate to `http://localhost:5173`
2. View the real-time leaderboard
3. Top 3 teams are displayed on the podium
4. Toggle dark/light mode using the button in the top-right corner

### Admin Dashboard

1. Navigate to `http://localhost:5173/admin`
2. Login with admin credentials, or
3. If you don't have an account, click "Create Admin Account" or go to `http://localhost:5173/register`
4. **Add Team**: Click "Add Team" button, fill in the form
5. **Update Score**: 
   - Use quick adjust buttons: -100, -50, -10, -5, -1, +1, +5, +10, +50, +100
   - Use custom adjust input to add/subtract any amount
   - Set exact score directly in the input field
6. **Update Progress**: 
   - Use the slider to set project completion percentage (0-100%)
   - Quick buttons: 0%, 25%, 50%, 75%, 100%
   - **Purpose**: Shows how far along each team's project is (independent of score)
   - **Note**: Progress is separate from score - it represents project completion status
7. **Update Logo**: Enter a logo URL
8. **Delete Team**: Click the trash icon

All changes are broadcast in real-time to all connected clients!

## 🎨 Features Details

### Gamification

- **Podium Display**: Top 3 teams with medals (🥇🥈🥉)
- **Confetti**: Triggers when a team enters the top 3
- **Rank Animations**: 
  - Slide up (green) when rank improves
  - Slide down (red) when rank decreases
  - Flip animation on score changes
- **Progress Bars**: Visual progress indicator for each team
- **Pulse Glow**: Top 3 teams have a glowing effect

### Accessibility (WCAG AA)

- Proper ARIA labels on interactive elements
- Keyboard navigation support
- High contrast colors
- Focus indicators
- Screen reader friendly
- Semantic HTML

## 🚢 Deployment

### Docker Deployment (Recommended)

1. **Build and run:**
   ```bash
   docker-compose up -d --build
   ```

2. **Set environment variables in `.env`:**
   ```env
   JWT_SECRET=your-production-secret-key
   ```

3. **Access:**
   - Frontend: http://your-server:5173
   - Backend: http://your-server:5000

### Cloud Deployment

#### Backend (Render/Railway)

1. Push code to GitHub
2. Connect repository to Render/Railway
3. Set environment variables:
   - `MONGODB_URI` (your MongoDB connection string)
   - `JWT_SECRET` (strong random string)
   - `FRONTEND_URL` (your frontend URL)
   - `NODE_ENV=production`
4. Deploy

#### Frontend (Vercel)

1. Push code to GitHub
2. Import project in Vercel
3. Set environment variables:
   - `VITE_API_URL` (your backend URL)
   - `VITE_SOCKET_URL` (your backend URL)
4. Deploy

**Note**: Update CORS settings in backend to allow your production frontend URL.

### Docker Production Build

For production, you can build optimized images:

```bash
# Build production images
docker-compose -f docker-compose.yml build

# Run in production mode
docker-compose -f docker-compose.yml up -d
```

## 🔒 Security Notes

- Change default admin credentials in production
- Use a strong `JWT_SECRET` (at least 32 characters)
- Use HTTPS in production
- Keep MongoDB connection string secure
- Consider rate limiting for production
- Validate all inputs on backend

## 🛠️ Development

### Backend Scripts

```bash
npm start      # Start production server
npm run dev    # Start with auto-reload
npm run seed   # Seed admin user
```

### Frontend Scripts

```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run preview # Preview production build
```

## 📝 Database Schema

### Team Model
```javascript
{
  name: String (required),
  score: Number (default: 0),
  logoUrl: String (optional),
  progress: Number (0-100),
  updatedAt: Date
}
```

### User Model (Admin)
```javascript
{
  username: String (unique, required),
  passwordHash: String (required),
  role: "admin"
}
```

## 🐛 Troubleshooting

### Backend won't start
- Check MongoDB is running and connection string is correct
- Verify all environment variables are set
- Check port 5000 is not in use

### Frontend can't connect to backend
- Verify backend is running on port 5000
- Check CORS settings in backend
- Verify `VITE_API_URL` matches backend URL

### Socket.io not working
- Check both frontend and backend URLs are correct
- Verify CORS allows your frontend origin
- Check browser console for errors

### Admin login fails
- Run `npm run seed` to create admin user
- Check username/password are correct
- Verify JWT_SECRET is set

## 📄 License

This project is created for Nuit de l'Info 2025.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 🙏 Acknowledgments

Built for Nuit de l'Info 2025 hackathon.

---

**Made with ❤️ for Nuit de l'Info 2025**

