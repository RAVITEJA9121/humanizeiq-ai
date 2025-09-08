# File Explorer v2

A modern, production-ready React 18+ application for file and folder management with SSO authentication.

## Features

- 🔐 **SSO Authentication** - Google and Microsoft OAuth 2.0 integration
- 📁 **File Management** - Upload, download, preview, and organize files
- 🗂️ **Folder Management** - Create, navigate, and organize folders
- 🔍 **Search** - Search files and folders by name and type
- 👁️ **File Preview** - Preview images, videos, audio, PDFs, and documents
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎨 **Modern UI** - Clean, intuitive interface with TailwindCSS
- ⚡ **Fast Performance** - React Query for efficient data caching
- 🔒 **Secure** - JWT token management with Axios interceptors

## Tech Stack

- **React 18+** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **TailwindCSS** - Utility-first CSS framework
- **React Router v6** - Client-side routing
- **React Query** - Server state management and caching
- **Axios** - HTTP client with interceptors
- **Zustand** - Lightweight state management
- **Lucide React** - Beautiful icons
- **Vite** - Fast build tool and dev server

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running (FastAPI)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd file-explorer-v2
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env
```

4. Update `.env` with your API base URL:
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_APP_NAME=File Explorer
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## API Integration

This application integrates with a FastAPI backend that provides the following endpoints:

### Authentication
- `GET /auth/providers` - Get available SSO providers
- `GET /auth/{provider}/login` - Redirect to provider login
- `GET /auth/{provider}/callback` - Handle OAuth callback (backend processes the code)
- `GET /auth/me` - Get current user info
- `POST /auth/logout` - Logout user

### OAuth Flow
1. User clicks login → Frontend redirects to `/auth/{provider}/login`
2. Backend redirects to provider → User sees provider's login/consent screen
3. User consents → Provider redirects to frontend at `/auth/{provider}/callback?code=...`
4. Frontend receives code → Makes API call to backend `/auth/{provider}/callback?code=...`
5. Backend processes callback → Returns JWT tokens and user data
6. Frontend stores tokens → Redirects to `/files`

## OAuth Redirect URIs to Configure:

- **Google Cloud Console**: `http://localhost:3000/auth/google/callback`
- **Microsoft App Registration**: `http://localhost:3000/auth/microsoft/callback`

For production, use: `https://yourdomain.com/auth/{provider}/callback`

### Backend Configuration
Your FastAPI backend should be configured to:
1. Handle OAuth callbacks at `/auth/{provider}/callback`
2. Exchange authorization codes for access tokens
3. Return JWT tokens and user data as JSON response
4. The callback endpoints should return the authentication data directly

### File Management
- `GET /folders/root` - Get root folder contents
- `GET /folders/{id}/contents` - Get folder contents
- `POST /folders/` - Create new folder
- `POST /files/` - Upload file
- `GET /files/{id}` - Get file details
- `GET /files/{id}/download` - Get download URL
- `GET /files/{id}/preview` - Get preview URL
- `GET /files/{id}/metadata` - Get file metadata

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Breadcrumb.tsx
│   ├── CreateFolderModal.tsx
│   ├── FileItem.tsx
│   ├── FilePreviewModal.tsx
│   ├── FileUpload.tsx
│   ├── LoadingSpinner.tsx
│   ├── Navbar.tsx
│   ├── SearchBar.tsx
│   └── ViewToggle.tsx
├── hooks/              # Custom React hooks
│   ├── useAuth.ts
│   └── useFiles.ts
├── pages/              # Page components
│   ├── FileExplorerPage.tsx
│   ├── FilePreviewPage.tsx
│   ├── LoginPage.tsx
│   ├── NotFoundPage.tsx
│   └── ProfilePage.tsx
├── services/           # API services
│   └── api.ts
├── stores/             # State management
│   └── authStore.ts
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   └── index.ts
├── App.tsx             # Main app component
├── main.tsx            # App entry point
└── index.css           # Global styles
```

## Key Features

### Authentication Flow
- OAuth 2.0 integration with Google and Microsoft
- JWT token storage in localStorage
- Automatic token refresh and logout on expiration
- Protected routes with authentication checks

### File Explorer
- Grid and list view modes
- Breadcrumb navigation
- Search functionality
- File and folder icons based on type
- Drag and drop file upload
- Progress indicators for uploads

### File Operations
- Upload files with validation
- Download files using presigned URLs
- Preview files (images, videos, audio, PDFs)
- Create and navigate folders
- File metadata display

### UI/UX
- Responsive design for all screen sizes
- Loading states and error handling
- Smooth animations and transitions
- Accessible components
- Modern, clean interface

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier

### Code Quality

The project includes:
- ESLint for code linting
- Prettier for code formatting
- TypeScript for type safety
- Husky for git hooks (optional)

## Deployment

The application can be deployed to any static hosting service:

1. Build the application: `npm run build`
2. Upload the `dist` folder to your hosting service
3. Configure environment variables
4. Set up proper routing for SPA (redirect all routes to index.html)

### Environment Variables

- `VITE_API_BASE_URL` - Backend API base URL
- `VITE_APP_NAME` - Application name

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
