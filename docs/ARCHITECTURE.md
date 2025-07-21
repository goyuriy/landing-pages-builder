# Architecture Design: Agentic Landing Page Builder

## Overview

This document outlines the architecture for an agentic landing page builder that follows **functional core with effectful shell** principles. The system uses a LangGraph/Python backend for conversational AI and a Next.js/React frontend for the user interface.

## Core Principles

### 1. Functional Core Design
- **Pure Functions**: Business logic is implemented as pure, side-effect-free functions
- **Effectful Shell**: IO operations, state mutations, and external calls are isolated in adapters
- **Composability**: Small, focused modules that can be combined and tested independently
- **Immutability**: Data structures are immutable; state changes create new instances

### 2. Domain-Driven Organization
Code is organized by domain/responsibility rather than technology:

```
src/
├── domain/
│   ├── conversation/     # Conversation management
│   ├── page-builder/    # Page assembly logic
│   ├── agent/           # AI agent decision logic
│   └── components/      # Component metadata & registry
├── shared/              # Cross-domain utilities
└── infrastructure/      # Technical concerns
```

## Domain Architecture

### 1. Conversation Domain (`domain/conversation/`)

**Core Functions** (Pure):
```typescript
// core.fns
export const createSession = (objective: string): Session => ({...})
export const processUserMessage = (session: Session, message: string): Session => ({...})
export const shouldContinueConversation = (session: Session): boolean => {...}
export const extractUserIntent = (message: string): UserIntent => ({...})
```

**State Types**:
```typescript
// state.types
export interface Session {
  id: string
  objective: string
  phase: ConversationPhase
  collectedInfo: Record<string, any>
  messageHistory: MessageHistoryItem[]
}

export interface UserIntent {
  type: 'requirement' | 'edit' | 'approval' | 'clarification'
  entities: Record<string, any>
  confidence: number
}
```

**Adapters** (Effectful):
```typescript
// websocket.adapter.ts
export class WebSocketAdapter {
  async sendMessage(sessionId: string, message: string): Promise<void> {...}
  async streamUpdates(sessionId: string): AsyncIterable<Update> {...}
}
```

### 2. Page Builder Domain (`domain/page-builder/`)

**Core Functions** (Pure):
```typescript
// core.fns
export const assemblePage = (components: Component[], layout: Layout): PageStructure => ({...})
export const validatePageStructure = (page: PageStructure): ValidationResult => ({...})
export const optimizeLayout = (components: Component[]): Layout => ({...})
export const generatePageCode = (page: PageStructure): string => {...}
```

**Component Types**:
```typescript
// component.types.ts
export interface Component {
  id: string
  type: string
  props: Record<string, any>
  position: number
  metadata?: Record<string, any>
}

export interface PageStructure {
  components: Component[]
  layout: Layout
  metadata: PageMetadata
}
```

**Adapters** (Effectful):
```typescript
// renderer.adapter.ts
export class ReactRendererAdapter {
  async renderComponent(component: Component): Promise<ReactElement> {...}
  async renderPage(page: PageStructure): Promise<ReactElement> {...}
}
```

### 3. Agent Domain (`domain/agent/`)

**Core Functions** (Pure):
```typescript
// core.fns
export const decideNextAction = (session: Session): AgentAction => ({...})
export const generateQuestion = (session: Session): string => {...}
export const selectComponents = (requirements: Requirements): Component[] => ({...})
export const validateAgentDecision = (decision: AgentDecision): boolean => {...}
```

**Graph Nodes** (LangGraph):
```python
# graph.nodes.py
@node
def start_conversation(state: State) -> State:
    """Initialize conversation with user"""
    return state.update(
        phase="gathering_requirements",
        agent_response=generate_greeting(state.objective)
    )

@node
def process_user_response(state: State) -> State:
    """Process user input and extract information"""
    intent = extract_user_intent(state.last_message)
    return state.update(
        collected_info=merge_info(state.collected_info, intent.entities),
        message_history=append_message(state.message_history, state.last_message)
    )

@node
def decide_next_step(state: State) -> State:
    """Decide what to do next based on current state"""
    action = decide_next_action(state)
    return state.update(next_action=action)
```

**Tools Adapter** (Effectful):
```python
# tools.adapter.py
class ComponentDatabaseTool:
    async def search_components(self, tags: List[str]) -> List[ComponentMetadata]:
        """Search for components by tags"""
        return await self.firestore_client.search_components(tags)
    
    async def get_component_schema(self, component_id: str) -> Dict:
        """Get component schema for validation"""
        return await self.firestore_client.get_component_schema(component_id)
```

### 4. Components Domain (`domain/components/`)

**Core Functions** (Pure):
```typescript
// core.fns
export const validateComponentProps = (component: Component, schema: JSONSchema): ValidationResult => ({...})
export const filterComponentsByTags = (components: Component[], tags: string[]): Component[] => ({...})
export const generateComponentId = (type: string, props: Record<string, any>): string => {...}
export const mergeComponentProps = (base: Record<string, any>, override: Record<string, any>): Record<string, any> => ({...})
```

**Registry Types**:
```typescript
// registry.types.ts
export interface ComponentRegistry {
  [componentId: string]: ComponentMetadata
}

export interface ComponentMetadata {
  id: string
  name: string
  type: string
  tags: string[]
  description: string
  propsSchema: JSONSchema
  examples: ComponentExample[]
  version: string
}
```

**Firestore Adapter** (Effectful):
```typescript
// firestore.adapter.ts
export class FirestoreComponentAdapter {
  async getComponent(componentId: string): Promise<ComponentMetadata> {...}
  async searchComponents(criteria: SearchCriteria): Promise<ComponentMetadata[]> {...}
  async saveComponent(component: ComponentMetadata): Promise<void> {...}
}
```

## State Management

### Frontend State (Zustand)
```typescript
// stores/conversation.store.ts
interface ConversationStore {
  sessionId: string | null
  messages: Message[]
  pageStructure: PageStructure | null
  isLoading: boolean
  
  // Actions
  startConversation: (objective: string) => Promise<void>
  sendMessage: (content: string) => Promise<void>
  updatePageStructure: (structure: PageStructure) => void
}

export const useConversationStore = create<ConversationStore>((set, get) => ({
  // Implementation...
}))
```

### Backend State (LangGraph)
```python
# state.py
from typing import TypedDict, List, Optional
from dataclasses import dataclass

@dataclass
class State:
    session_id: str
    objective: str
    phase: str
    collected_info: dict
    page_structure: Optional[dict]
    message_history: List[dict]
    last_agent_question: Optional[str]
    next_action: Optional[str]
```

## Communication Protocol

### Real-Time Updates (Server-Sent Events)
```typescript
// infrastructure/sse.client.ts
export class SSEClient {
  private eventSource: EventSource | null = null
  
  connect(sessionId: string): void {
    this.eventSource = new EventSource(`/api/conversation/${sessionId}/stream`)
    this.eventSource.onmessage = (event) => {
      const update = JSON.parse(event.data)
      this.handleUpdate(update)
    }
  }
  
  private handleUpdate(update: ConversationUpdate): void {
    switch (update.type) {
      case 'message':
        useConversationStore.getState().addMessage(update.message)
        break
      case 'page_structure':
        useConversationStore.getState().updatePageStructure(update.pageStructure)
        break
      case 'status':
        useConversationStore.getState().setStatus(update.status)
        break
    }
  }
}
```

## Error Handling Strategy

### Frontend Error Boundaries
```typescript
// components/ErrorBoundary.tsx
export class ConversationErrorBoundary extends React.Component {
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to monitoring service
    logError(error, errorInfo)
    
    // Show user-friendly error message
    this.setState({ hasError: true })
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback onRetry={this.handleRetry} />
    }
    return this.props.children
  }
}
```

### Backend Error Handling
```python
# error_handling.py
from typing import Callable, Any
from functools import wraps

def handle_agent_errors(func: Callable) -> Callable:
    @wraps(func)
    async def wrapper(*args, **kwargs) -> Any:
        try:
            return await func(*args, **kwargs)
        except AgentError as e:
            # Log error and return graceful response
            logger.error(f"Agent error: {e}")
            return {"error": str(e), "type": "agent_error"}
        except Exception as e:
            # Log unexpected errors
            logger.exception(f"Unexpected error in {func.__name__}")
            return {"error": "Internal server error", "type": "internal_error"}
    return wrapper
```

## Testing Strategy

### Unit Tests (Pure Functions)
```typescript
// domain/conversation/__tests__/core.fns.test.ts
describe('processUserMessage', () => {
  it('should extract user intent from message', () => {
    const session = createTestSession()
    const message = "I want a hero section with a blue background"
    
    const result = processUserMessage(session, message)
    
    expect(result.collectedInfo.heroSection).toBeDefined()
    expect(result.collectedInfo.backgroundColor).toBe('blue')
  })
  
  it('should handle empty message gracefully', () => {
    const session = createTestSession()
    const message = ""
    
    const result = processUserMessage(session, message)
    
    expect(result.messageHistory).toHaveLength(1)
    expect(result.collectedInfo).toEqual(session.collectedInfo)
  })
})
```

### Integration Tests (Effectful Boundaries)
```typescript
// infrastructure/__tests__/websocket.adapter.test.ts
describe('WebSocketAdapter', () => {
  it('should send message and receive response', async () => {
    const adapter = new WebSocketAdapter()
    const sessionId = 'test-session'
    const message = 'Hello agent'
    
    const response = await adapter.sendMessage(sessionId, message)
    
    expect(response).toBeDefined()
    expect(response.sessionId).toBe(sessionId)
  })
})
```

## Performance Considerations

### Frontend Optimization
- **Component Memoization**: React.memo for expensive components
- **Virtual Scrolling**: For long conversation histories
- **Lazy Loading**: Components loaded on-demand
- **State Normalization**: Efficient state updates

### Backend Optimization
- **Caching**: Component metadata and frequently used data
- **Connection Pooling**: Database connections
- **Streaming**: Real-time updates without blocking
- **Rate Limiting**: Prevent abuse

## Security Considerations

### Authentication & Authorization
```typescript
// infrastructure/auth.ts
export class AuthService {
  async validateSession(sessionId: string): Promise<boolean> {
    // Validate session exists and is active
    return await this.sessionStore.isValid(sessionId)
  }
  
  async authorizeComponentAccess(componentId: string, sessionId: string): Promise<boolean> {
    // Check if user can access this component
    return await this.componentStore.canAccess(componentId, sessionId)
  }
}
```

### Input Validation
```typescript
// shared/validation.ts
export const validateUserMessage = (message: any): UserMessage => {
  const schema = z.object({
    content: z.string().min(1).max(1000),
    messageType: z.enum(['text', 'edit_request', 'approval']).optional(),
    context: z.record(z.any()).optional()
  })
  
  return schema.parse(message)
}
```

## Deployment Architecture

### Frontend (Vercel)
```
┌─────────────────┐
│   Vercel Edge   │
│   (Next.js)     │
│                 │
│ • Static Assets │
│ • API Routes    │
│ • SSR/SSG       │
└─────────────────┘
```

### Backend (Google Cloud Run)
```
┌─────────────────┐
│   Cloud Run     │
│   (LangGraph)   │
│                 │
│ • Auto-scaling  │
│ • Containerized │
│ • Managed       │
└─────────────────┘
```

### Database (Firestore)
```
┌─────────────────┐
│   Firestore     │
│                 │
│ • NoSQL         │
│ • Real-time     │
│ • Scalable      │
└─────────────────┘
```

## Monitoring & Observability

### Metrics to Track
- **Conversation Success Rate**: Percentage of conversations that result in a complete page
- **Agent Response Time**: Time from user message to agent response
- **Component Usage**: Most/least used components
- **Error Rates**: By domain and operation type
- **User Engagement**: Session duration, message count

### Logging Strategy
```python
# monitoring/logging.py
import structlog

logger = structlog.get_logger()

def log_conversation_event(event_type: str, session_id: str, **kwargs):
    logger.info(
        "conversation_event",
        event_type=event_type,
        session_id=session_id,
        **kwargs
    )

def log_agent_decision(session_id: str, decision: dict, confidence: float):
    logger.info(
        "agent_decision",
        session_id=session_id,
        decision=decision,
        confidence=confidence
    )
```

This architecture provides a solid foundation for building a scalable, maintainable agentic landing page builder that follows functional programming principles while maintaining clear separation of concerns. 