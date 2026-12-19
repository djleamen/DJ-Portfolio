# GitHub Copilot Instructions for DJ Leamen's Portfolio

## Project Overview

This is a personal portfolio website built with Vue.js 3 and TypeScript, featuring a serverless backend using Azure Functions and MongoDB Atlas for data storage. The site is deployed on Azure Static Web Apps.

## Tech Stack

### Frontend
- **Framework**: Vue.js 3 with Composition API
- **Language**: TypeScript
- **Build Tool**: Vite
- **UI**: Vue components with their own CSS (no UI framework)
- **Routing**: Vue Router 4

### Backend
- **Platform**: Azure Functions (Node.js 20)
- **Programming Model**: Azure Functions v4
- **Database**: MongoDB Atlas
- **Language**: JavaScript (Node.js)

### Deployment
- **Hosting**: Azure Static Web Apps
- **CI/CD**: GitHub Actions (see `.github/workflows/`)
- **API Runtime**: Node.js 20

## Project Structure

```
portfolio/
├── src/                    # Vue.js frontend source
│   ├── components/        # Reusable Vue components (Navbar, MobileWarning, ProjectPage)
│   ├── views/            # Page components (Home, About, Projects, Services, Contact)
│   ├── services/         # API client services
│   ├── router/           # Vue Router configuration
│   ├── assets/           # Static assets (images, styles)
│   └── App.vue           # Root component
├── api/                   # Azure Functions backend
│   ├── src/
│   │   └── functions/    # One file per endpoint (v4 model)
│   └── shared/           # Shared utilities (database connection)
├── scripts/              # Utility scripts (data migration)
└── public/               # Static public assets
```

## Development Guidelines

### Code Style
- Use TypeScript for all frontend code
- Use Composition API (`<script setup>`) for Vue components
- Follow Vue 3 style guide conventions
- Use async/await for asynchronous operations
- Destructure imports where appropriate
- Use meaningful variable and function names

### Component Guidelines
- Components should be self-contained and reusable
- Use TypeScript interfaces for component props
- Prefer `<script setup lang="ts">` syntax
- Match the styles of the existing components
- Keep components focused on a single responsibility

### API Endpoint Patterns
All API endpoints follow this pattern:
- `GET /api/certs` - Certifications data
- `GET /api/courses` - Course information (with education details)
- `GET /api/education` - Education history
- `GET /api/projects` - Portfolio projects
- `GET /api/skills` - Technical skills (categorized)
- `GET /api/work` - Work experience

API responses return JSON data directly from MongoDB collections.

### Database Access
- MongoDB connection is managed in `api/shared/`
- Use MongoDB Node.js driver (v6+)
- Always handle connection errors gracefully
- Connection string is stored in `MONGODB_URI` environment variable

### Azure Functions Best Practices
- Use Azure Functions v4 programming model
- Add one file per function in `api/src/functions/`; each registers itself with `app.http` (`main` in `api/package.json` is `src/functions/*.js`)
- Set CORS appropriately for local development
- Use `@azure/functions` v4.5.0+

## Development Commands

### Frontend Development
```bash
npm install          # Install dependencies
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Build for production
npm run type-check   # TypeScript type checking
npm run lint         # Run ESLint
npm run preview      # Preview production build
```

### API Development
```bash
cd api
npm install          # Install API dependencies
npm start            # Start Azure Functions locally (http://localhost:7071)
```

### Running Both
To run the full application locally:
1. Terminal 1: `cd api && npm start` (API on port 7071)
2. Terminal 2: `npm run dev` (Frontend on port 5173)

The frontend dev server proxies `/api` requests to the local Azure Functions runtime.

### Data Migration
```bash
cd scripts
npm install
npm run migrate      # Migrate data to MongoDB
```

## Environment Configuration

### Local Development
- Copy `.env.example` to `.env` for frontend environment variables
- Copy `api/local.settings.json.example` to `api/local.settings.json`
- Add your MongoDB connection string to `local.settings.json`:
  ```json
  {
    "Values": {
      "MONGODB_URI": "your-connection-string"
    }
  }
  ```

### Azure Deployment
Environment variables are configured in Azure Static Web Apps:
- `MONGODB_URI` - MongoDB Atlas connection string
- `FUNCTIONS_WORKER_RUNTIME` - Set to "node"

## Testing Guidelines

- Currently, there is minimal test infrastructure
- When adding tests, use a framework consistent with the Vue ecosystem (Vitest recommended)
- API functions should be testable without database dependencies (use mocks)

## Common Patterns

### Making API Calls (Frontend)
```typescript
import { apiService } from '@/services/api';

// fetch() under the hood; the base URL is VITE_API_BASE_URL, or /api
const projects = await apiService.getProjects();
```

### Azure Function Structure (v4 Model)
```javascript
const { app } = require('@azure/functions');

app.http('functionName', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'endpoint',
    handler: async (request, context) => {
        try {
            const db = await connectToDatabase();
            const data = await db.collection('collectionName').find({}).toArray();
            
            return {
                status: 200,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                body: JSON.stringify(data)
            };
        } catch (error) {
            context.error('Error:', error);
            return {
                status: 500,
                headers: {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                body: JSON.stringify({ error: 'Error message' })
            };
        }
    }
});
```

### MongoDB Query Pattern
```javascript
const { MongoClient } = require('mongodb');
const client = new MongoClient(process.env.MONGODB_URI);

await client.connect();
const db = client.db('portfolio');
const collection = db.collection('collectionName');
const results = await collection.find({}).toArray();
await client.close();
```

## Important Notes

- **Node Version**: Always use Node.js 20+ (specified in `.nvmrc` and `package.json`)
- **TypeScript**: Frontend uses TypeScript; ensure type safety
- **Proxy Setup**: Vite dev server proxies `/api` to `http://localhost:7071`
- **Static Web Apps**: Deployment configuration in `staticwebapp.config.json`
- **Build Output**: Frontend builds to `dist/` directory
- **Azure Functions v4**: Each file in `api/src/functions/` registers its own function

## Documentation References

- Main README: `README.md` - Setup instructions and architecture

## When Making Changes

1. **Frontend Changes**: 
   - Update TypeScript types as needed
   - Run `npm run type-check` to verify
   - Test in browser at http://localhost:5173
   - Ensure mobile responsiveness

2. **API Changes**:
   - Test locally with Azure Functions Core Tools
   - Verify MongoDB connection and queries
   - Check CORS settings if needed
   - Ensure error handling is implemented

3. **Before Committing**:
   - Run type checking: `npm run type-check`
   - Run linter: `npm run lint`
   - Build successfully: `npm run build`
   - Test both frontend and API together

## Deployment

- Merging to `main` branch triggers automatic deployment via GitHub Actions
- GitHub Actions workflow: `.github/workflows/azure-static-web-apps-nice-tree-052c2950f.yml`
- Frontend and API are deployed together as a Static Web App
- Check Azure Portal for deployment logs and monitoring
