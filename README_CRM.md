# CRM AI Assistant

A modern, AI-powered CRM application built with Next.js, TypeScript, and OpenAI GPT-4. Manage your sales leads through natural conversation.

## 🎯 Features

### ✅ Completed Tasks

1. **Project Setup and Database Infrastructure**
   - Next.js with TypeScript and Tailwind CSS
   - PostgreSQL database with Docker Compose
   - Drizzle ORM with schemas for users and leads
   - Environment configuration for database, auth, and OpenAI

2. **Authentication System**
   - Email-based sign-up and sign-in using better-auth
   - Session management and protected routes
   - Middleware for route protection
   - Sign-out functionality

3. **Lead Management API**
   - Full CRUD operations (Create, Read, Update, Delete)
   - Zod validation for input data
   - User-scoped queries for data isolation
   - Comprehensive error handling
   - Excel export endpoint

4. **GPT-4 Conversational Interface**
   - OpenAI function calling for lead operations
   - Natural language command processing
   - Real-time chat interface
   - Context-aware responses
   - Support for create, update, list, and delete operations

5. **Dashboard & Analytics**
   - Real-time analytics charts (Recharts)
   - New leads today counter
   - Conversion rate tracking
   - Pipeline breakdown by stage
   - Recent leads table
   - One-click Excel export
   - Responsive mobile-first design
   - Teal-themed UI

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- OpenAI API key

### Installation

1. Clone the repository
   ```bash
   git clone <your-repo-url>
   cd crm-ai-assistant-sonnet
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Set up environment variables
   ```bash
   cp .env.example .env
   ```

   Update `.env` with your values:
   - `OPENAI_API_KEY`: Your OpenAI API key
   - `BETTER_AUTH_SECRET`: A random 32+ character string
   - Other database and auth settings (defaults should work for local dev)

4. Start the PostgreSQL database
   ```bash
   npm run db:dev
   ```

5. Push the database schema
   ```bash
   npm run db:push
   ```

6. Run the development server
   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000)

## 📚 Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/[...all]/      # Authentication endpoints
│   │   ├── chat/               # AI chat endpoint
│   │   ├── dashboard/          # Analytics endpoint
│   │   └── leads/              # Lead CRUD endpoints
│   ├── dashboard/              # Main dashboard page
│   ├── sign-in/                # Sign-in page
│   └── sign-up/                # Sign-up page
├── components/
│   ├── chat-interface.tsx      # AI chat UI
│   ├── dashboard-stats.tsx     # Stats cards
│   ├── pipeline-chart.tsx      # Pipeline visualization
│   └── recent-leads-table.tsx  # Leads table
├── db/
│   └── schema/
│       ├── auth.ts             # User & session tables
│       └── leads.ts            # Leads table
├── lib/
│   ├── auth.ts                 # better-auth configuration
│   ├── auth-client.ts          # Client-side auth
│   ├── openai.ts               # OpenAI setup
│   ├── session.ts              # Server-side session helpers
│   └── validations/
│       └── lead.ts             # Zod validation schemas
└── middleware.ts               # Route protection
```

## 🤖 Using the AI Assistant

The AI assistant understands natural language commands like:

- "Add a lead named John Doe from Acme Corp, email john@acme.com, stage Prospect"
- "Update John Doe's stage to Qualified"
- "Show me all leads in the Negotiation stage"
- "Delete the lead for john@acme.com"

## 🗄️ Database Schema

### Users Table
- id, email, name, emailVerified, image, createdAt, updatedAt

### Leads Table
- id, name, email, company, stage, notes, userId, createdAt, updatedAt
- Stages: Prospect, Qualified, Negotiation, Closed, Lost

## 📊 API Endpoints

### Authentication
- `POST /api/auth/sign-up` - Register new user
- `POST /api/auth/sign-in` - Sign in
- `POST /api/auth/sign-out` - Sign out

### Leads
- `GET /api/leads` - List all leads
- `POST /api/leads` - Create a lead
- `GET /api/leads/[id]` - Get a lead
- `PUT /api/leads/[id]` - Update a lead
- `DELETE /api/leads/[id]` - Delete a lead
- `GET /api/leads/export` - Export to Excel

### Dashboard
- `GET /api/dashboard` - Get analytics data

### Chat
- `POST /api/chat` - Send message to AI assistant

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, Shadcn UI
- **Database**: PostgreSQL, Drizzle ORM
- **Authentication**: better-auth
- **AI**: OpenAI GPT-4 with function calling
- **Charts**: Recharts
- **Excel Export**: ExcelJS
- **Dev Tools**: Docker, ESLint, Prettier

## 📝 Task Management

A custom task manager CLI is included:

```bash
node task-manager list-tasks
node task-manager start-task <task_id>
node task-manager complete-task <task_id> "completion message"
```

All tasks are tracked in `tasks.json`.

## 🎨 Color Theme

The app uses a teal color scheme throughout:
- Primary: Teal (#14B8A6)
- Various shades for depth and hierarchy
- WCAG-compliant contrast ratios

## 🔒 Security

- Session-based authentication
- Protected API routes with middleware
- User-scoped data queries
- Input validation with Zod
- Environment variables for secrets

## 📱 Responsive Design

- Mobile-first approach
- Responsive charts and tables
- Touch-friendly UI elements
- Sidebar navigation on desktop
- Tab-based layout on mobile

## 🚢 Deployment

The app is ready to deploy to:
- Vercel (recommended for Next.js)
- Any Node.js hosting platform
- Docker containers

Remember to:
1. Set environment variables in production
2. Use a managed PostgreSQL instance
3. Secure your BETTER_AUTH_SECRET
4. Update BETTER_AUTH_URL to your domain

## 📄 License

MIT
