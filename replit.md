# Overview

A 3D Rubik's Cube game built with React and Three.js featuring real-time multiplayer, user authentication, customizable skins, and competitive gameplay. The application combines an immersive 3D puzzle experience with social features like leaderboards and multiplayer rooms.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **3D Rendering**: Three.js via React Three Fiber for hardware-accelerated 3D cube rendering
- **UI Components**: Radix UI primitives with Tailwind CSS for consistent, accessible design
- **State Management**: Zustand stores for game state, authentication, audio, and multiplayer
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Server**: Express.js with TypeScript providing RESTful API endpoints
- **Session Management**: Express sessions with in-memory storage for user authentication
- **Authentication**: Passport.js with local strategy for username/password authentication
- **Real-time Communication**: WebSocket server for multiplayer game rooms and live interactions
- **API Design**: RESTful endpoints for user management, game sessions, leaderboards, and shop

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Users table with game statistics, game sessions for tracking solves, leaderboards for rankings, and multiplayer rooms
- **Migrations**: Drizzle Kit for database schema management and version control
- **In-Memory Storage**: Fallback memory storage implementation for development

## Authentication and Authorization
- **Strategy**: Session-based authentication using Passport.js local strategy
- **Password Security**: Bcrypt for secure password hashing and verification
- **Session Storage**: Express sessions with configurable store (memory store for development)
- **Authorization Middleware**: Route protection with requireAuth, optionalAuth, and requireAdmin guards

## External Dependencies
- **Database Provider**: Neon Database (PostgreSQL) via @neondatabase/serverless driver
- **Audio**: Web Audio API integration for sound effects and background music
- **3D Graphics**: Three.js ecosystem (@react-three/fiber, @react-three/drei, @react-three/postprocessing)
- **State Management**: Zustand for lightweight, scalable state management
- **HTTP Client**: Fetch API with TanStack Query for server state management and caching
- **Real-time**: Native WebSocket API for multiplayer functionality
- **Styling**: Tailwind CSS with custom design system and responsive components