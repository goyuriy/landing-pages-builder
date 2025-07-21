# Agentic Landing Page Builder

An intelligent system that uses conversational AI to automatically generate custom landing pages. Built with a LangGraph/Python backend for the AI agent and a Next.js/React frontend for the user interface.

## 🎯 Project Overview

This system allows users to describe their business needs through natural conversation, and an AI agent will automatically assemble a professional landing page using a curated library of React components.

### Key Features

- **Conversational Interface**: Natural language interaction with an AI agent
- **Real-time Preview**: Live page updates as the conversation progresses
- **Component Library**: Curated collection of shadcn/ui and custom React components
- **Intelligent Assembly**: AI-driven component selection and layout optimization
- **Export & Deploy**: Generate static HTML or deploy directly to Vercel

## 🏗️ Architecture

This project follows **functional core with effectful shell** principles:

- **Pure Functions**: Business logic is implemented as side-effect-free functions
- **Effectful Shell**: IO operations and external calls are isolated in adapters
- **Domain-Driven**: Code organized by business domain rather than technology
- **Composable**: Small, focused modules that can be combined and tested independently

### Technology Stack

**Frontend:**
- Next.js 14 with App Router
- React 18 with TypeScript
- shadcn/ui component library
- Zustand for state management
- Tailwind CSS for styling

**Backend:**
- Python 3.11+
- LangGraph for conversational AI
- LangChain for LLM orchestration
- FastAPI for REST API
- WebSocket/SSE for real-time communication

**Database:**
- Firestore for component metadata and user data
- Real-time subscriptions for live updates

**Deployment:**
- Vercel for frontend hosting
- Google Cloud Run for backend services

## 📁 Project Structure

```
landing-pages-builder/
├── docs/
│   ├── ARCHITECTURE.md          # Detailed architecture design
│   ├── api-contract.yaml        # OpenAPI specification
│   └── PLANNING.md             # Original project planning
├── frontend/                    # Next.js application
│   ├── src/
│   │   ├── domain/             # Domain-driven modules
│   │   │   ├── conversation/   # Conversation management
│   │   │   ├── page-builder/   # Page assembly logic
│   │   │   ├── agent/          # AI agent integration
│   │   │   └── components/     # Component registry
│   │   ├── shared/             # Cross-domain utilities
│   │   └── infrastructure/     # Technical concerns
│   └── public/                 # Static assets
├── backend/                     # Python LangGraph application
│   ├── src/
│   │   ├── domain/             # Domain logic (pure functions)
│   │   ├── adapters/           # External integrations
│   │   └── infrastructure/     # Technical setup
│   └── tests/                  # Test suite
├── shared/                      # Shared types and utilities
├── TODO.md                      # Task tracker
└── README.md                    # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- Python 3.11+
- Git
- Firebase project (for Firestore)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/landing-pages-builder.git
   cd landing-pages-builder
   ```

2. **Set up the frontend**
   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   # Edit .env.local with your configuration
   npm run dev
   ```

3. **Set up the backend**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   cp .env.example .env
   # Edit .env with your configuration
   python -m uvicorn src.main:app --reload
   ```

4. **Configure Firebase**
   - Create a Firebase project
   - Enable Firestore
   - Set up security rules
   - Add your Firebase config to environment variables

### Environment Variables

**Frontend (.env.local):**
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
```

**Backend (.env):**
```bash
OPENAI_API_KEY=your_openai_api_key
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
```

## 🧪 Testing

### Frontend Tests
```bash
cd frontend
npm run test          # Unit tests
npm run test:e2e      # End-to-end tests
npm run test:coverage # Coverage report
```

### Backend Tests
```bash
cd backend
pytest               # Run all tests
pytest --cov        # With coverage
pytest -k "agent"   # Run specific test category
```

## 📚 Documentation

- **[Architecture Design](docs/ARCHITECTURE.md)**: Detailed system architecture
- **[API Contract](docs/api-contract.yaml)**: OpenAPI specification
- **[Planning Document](docs/PLANNING.md)**: Original project planning
- **[Task Tracker](TODO.md)**: Current development status

## 🔧 Development Workflow

### Adding New Components

1. Create the React component in `frontend/src/components/`
2. Add component metadata to Firestore
3. Update the component registry
4. Add tests for the component

### Extending the Agent

1. Add new nodes to the LangGraph in `backend/src/domain/agent/`
2. Create corresponding tools in `backend/src/adapters/`
3. Update the conversation flow
4. Add tests for the new functionality

### Code Style

- **Frontend**: ESLint + Prettier configuration
- **Backend**: Black + isort + flake8
- **TypeScript**: Strict mode enabled
- **Python**: Type hints required

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel --prod
```

### Backend (Google Cloud Run)
```bash
cd backend
gcloud run deploy landing-pages-builder-api \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the functional core principles
- Write tests for all new functionality
- Update documentation as needed
- Use conventional commit messages
- Ensure all tests pass before submitting PR

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [LangGraph](https://github.com/langchain-ai/langgraph) for the conversational AI framework
- [shadcn/ui](https://ui.shadcn.com/) for the component library
- [Vercel](https://vercel.com/) for hosting and deployment
- [Firebase](https://firebase.google.com/) for the database and real-time features 

# Button Component

A new Button component will be created at `src/domain/components/Button.tsx` as part of the Next.js frontend. This component will support multiple states (default, hover, active, disabled) and follow the project's design system using Tailwind CSS and shadcn/ui conventions. It will be used as a building block for landing pages. 