# QuickCourt - Sports Booking Platform

## Overview

QuickCourt is a full-stack, mobile-first web application for booking sports facilities, joining matches, and managing community-based sports activities. The platform enables users to discover and book courts, facility owners to manage their venues, and administrators to oversee the entire ecosystem. Built with modern web technologies, it features a responsive design optimized for Gen-Z users with fast loading times and intuitive navigation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **UI Components**: Radix UI primitives for accessibility and functionality
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **Mobile-First Design**: Responsive components with dedicated mobile navigation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with role-based access control (User, Owner, Admin)
- **Authentication**: Replit OIDC integration with session management
- **Middleware**: Express middleware for request logging, JSON parsing, and error handling

### Database Architecture
- **Database**: PostgreSQL with Drizzle ORM
- **Connection**: Neon serverless database with connection pooling
- **Schema**: Relational design with tables for users, facilities, courts, bookings, sports, reviews, coupons, and wallet transactions
- **Migrations**: Drizzle Kit for schema management and database migrations
- **Session Storage**: PostgreSQL-based session storage for authentication

### Authentication & Authorization
- **Provider**: Replit OIDC (OpenID Connect) for secure authentication
- **Session Management**: Express sessions with PostgreSQL store
- **Role-Based Access**: Three-tier role system (User, Owner, Admin)
- **Security**: JWT tokens with bcrypt password hashing (planned)

### Key Features Architecture
- **Booking System**: Court availability management with time slot booking
- **Payment Integration**: Wallet system with split payment functionality
- **Review System**: User ratings and feedback for facilities
- **Reward System**: Points-based loyalty program
- **Image Management**: Cloudinary integration for facility photos
- **Analytics**: Dashboard with booking trends and peak hours analysis

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit OIDC service
- **CDN/Assets**: Cloudinary for image storage and optimization

### Development Tools
- **Build System**: Vite with React plugin
- **Database ORM**: Drizzle with PostgreSQL dialect
- **Validation**: Zod for schema validation
- **UI Framework**: Radix UI with Tailwind CSS

### Planned Integrations
- **Payment Gateway**: Simulated payment system (UPI integration planned)
- **Communication**: WhatsApp API for booking confirmations
- **Maps**: Location services for facility discovery
- **Charts**: Recharts for analytics visualization

### Development Environment
- **Platform**: Replit-optimized with development banners and error handling
- **Hot Reload**: Vite HMR with middleware mode
- **Type Safety**: Full TypeScript coverage across frontend and backend
- **Code Quality**: ESLint and Prettier configuration (implicit)