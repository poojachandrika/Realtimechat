# Real-Time Chat Application

A production-ready real-time chat application built with FastAPI (Python), React, WebSockets, and MySQL.

## Features

- ✅ User registration and authentication (JWT)
- ✅ Real-time one-to-one messaging via WebSockets
- ✅ Online/offline user status indicators
- ✅ Typing indicators
- ✅ Message persistence in MySQL database
- ✅ Modern, responsive UI with TailwindCSS
- ✅ Clean architecture with separation of concerns

## Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM for database operations
- **MySQL** - Relational database
- **WebSockets** - Real-time bidirectional communication
- **JWT** - Secure authentication
- **Bcrypt** - Password hashing

### Frontend
- **React** - UI library
- **Vite** - Build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **WebSocket API** - Real-time communication

## Prerequisites

- Python 3.9+
- Node.js 16+
- MySQL 5.7+ or 8.0+

## Installation

### 1. Database Setup

Create a MySQL database:

```sql
CREATE DATABASE chatapp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file (copy from .env.example)
copy .env.example .env

# Edit .env and update your MySQL credentials:
# DATABASE_URL=mysql+aiomysql://root:your_password@localhost:3306/chatapp
# SECRET_KEY=your-secret-key-here

# Run the server
uvicorn app.main:app --reload
```

The backend will be available at `http://localhost:8000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Usage

1. **Register**: Create a new account with email, username, and password
2. **Login**: Sign in with your credentials
3. **Select User**: Click on a user from the list to start chatting
4. **Chat**: Send messages in real-time
5. **Online Status**: See who's online (green dot) or offline (gray dot)
6. **Typing Indicator**: See when someone is typing

## API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Project Structure

```
services/
├── backend/
│   ├── app/
│   │   ├── core/          # Configuration, database, security
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── api/           # API routes and WebSocket
│   │   └── main.py        # Application entry point
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── api/           # API client
    │   ├── components/    # React components
    │   ├── context/       # React context (Auth, Chat)
    │   └── App.jsx        # Main component
    └── package.json
```

## How Real-Time Communication Works

### WebSocket Connection Flow

1. **Authentication**: User logs in and receives JWT token
2. **WebSocket Handshake**: Client connects to `ws://localhost:8000/ws?token=<jwt>`
3. **Connection Manager**: Server stores the connection mapped to user ID
4. **Message Flow**:
   - User A sends message to User B
   - Server saves message to database
   - Server checks if User B is online
   - If online, server sends message to User B's WebSocket
   - Both users receive the message in real-time

### Message Types

**Client → Server:**
```json
{
  "type": "message",
  "recipient_id": 2,
  "content": "Hello!"
}
```

**Server → Client:**
```json
{
  "type": "message",
  "id": 1,
  "sender_id": 1,
  "recipient_id": 2,
  "content": "Hello!",
  "timestamp": "2026-02-17T12:00:00"
}
```

## Troubleshooting

### Backend Issues

- **Database connection error**: Verify MySQL is running and credentials in `.env` are correct
- **Module not found**: Ensure virtual environment is activated and dependencies are installed

### Frontend Issues

- **Cannot connect to backend**: Ensure backend is running on port 8000
- **WebSocket connection failed**: Check that JWT token is valid and not expired

## Production Deployment

### Backend
- Set `echo=False` in `database.py`
- Use a strong `SECRET_KEY` in production
- Use environment variables for sensitive data
- Set up proper CORS origins
- Use a production ASGI server like Gunicorn with Uvicorn workers

### Frontend
- Build for production: `npm run build`
- Serve the `dist` folder with a web server (Nginx, Apache, etc.)
- Update API URLs to production backend

## License

MIT
