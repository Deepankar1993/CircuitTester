# Circuit Simulator Design Document

**Date:** 2026-01-16
**Project:** Circuit Checker (EveryCircuit-like Circuit Simulator)
**Target:** Web-based interactive circuit simulator with real-time simulation and cloud storage

## Executive Summary

Building a general-purpose circuit simulator for web browsers targeting students, hobbyists, and professionals. Initial scope covers DC and basic AC circuits (resistors, capacitors, inductors, voltage sources). Using React + TypeScript frontend with Konva.js canvas, Node.js backend with PostgreSQL, and Web Worker-based simulation. Development follows vertical slice approach for sustainable side-project progress.

## Goals & Scope

### Target Audience
- Students learning circuit theory
- Hobbyists prototyping electronics projects
- Engineers quickly testing circuit ideas

### Initial Component Support
- **DC components:** Resistors, DC voltage sources, ground
- **AC components:** Capacitors, inductors, AC voltage sources
- **Instrumentation:** Voltmeter, ammeter, oscilloscope
- **Control:** Switches
- **Output:** LEDs

### Core Features
- Drag-and-drop component placement
- Interactive wiring between terminals
- Real-time circuit simulation
- Animated current flow visualization
- Oscilloscope for voltage/current graphs
- Cloud save/load with shareable links
- User authentication
- Circuit forking/cloning

## Architecture

### High-Level Structure

```
circuit-checker/
├── apps/
│   ├── web/          # React + TypeScript frontend
│   └── api/          # Express + TypeScript backend
├── packages/
│   ├── shared/       # Shared types, utilities
│   └── simulator/    # Circuit simulation engine wrapper
└── package.json      # pnpm workspaces
```

### Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (dev server + build)
- react-konva (canvas rendering)
- Zustand (state management)
- React Router (routing)
- TanStack Query (API data fetching)

**Backend:**
- Express + TypeScript
- Prisma (ORM)
- PostgreSQL (database)
- JWT (authentication)
- bcrypt (password hashing)

**Simulation:**
- Web Worker (off-main-thread)
- Existing circuit library wrapper (circuit-simulator-js or ngspice.js)

**Monorepo:**
- pnpm workspaces

### Three-Layer Architecture

#### 1. Simulation Engine (packages/simulator/)
- Wraps existing circuit simulation library
- Runs in Web Worker (prevents UI blocking)
- Parses circuit graph into simulation format
- Solves Kirchhoff's laws for voltages/currents
- Supports both DC and AC transient analysis
- Streams results back to main thread

**Key Responsibilities:**
- Circuit graph validation
- Nodal analysis execution
- Time-stepping for AC circuits
- Error detection (voltage loops, singular matrices)

#### 2. Frontend Canvas Layer (apps/web/)
- Interactive visual interface using react-konva
- Component-based architecture

**Key Components:**
- `CircuitCanvas` - Main Konva Stage wrapper
- `Component` - Individual circuit elements (draggable, rotatable)
- `Wire` - Connections with animated current flow
- `ComponentPalette` - Drag-and-drop component library
- `InspectorPanel` - Property editor and controls
- `Oscilloscope` - Time-domain voltage/current graphs

**State Management (Zustand):**
- `circuitStore` - Component positions, connections, values
- `simulationStore` - Current simulation state and results
- `uiStore` - Selected elements, tool mode, zoom/pan

#### 3. Backend API (apps/api/)
- RESTful API for persistence and sharing
- JWT-based authentication
- Circuit CRUD operations
- Public sharing with unique tokens
- Fork/clone functionality

### Data Flow

```
User Interaction → Canvas updates circuit graph →
Graph sent to simulator worker → Simulation solves equations →
Results stream back to main thread → Canvas animates current flow →
User saves to backend (optional)
```

**Real-time Simulation Loop:**
1. Circuit graph changes trigger worker message
2. Worker parses graph, initializes solver
3. Worker runs simulation step (every 16ms for 60fps)
4. Worker sends voltage/current results
5. React components re-render with new values
6. Wire animations update based on current magnitude

## Component Structure

### Frontend Hierarchy

```
App
├── AuthProvider
├── Layout
│   ├── Toolbar (save, load, share, run/pause)
│   └── MainWorkspace
│       ├── ComponentPalette (left sidebar)
│       │   ├── BasicComponents (R, C, L)
│       │   └── Sources (battery, AC, ground)
│       ├── CanvasEditor (center workspace)
│       │   ├── ComponentLayer (draggable elements)
│       │   ├── WireLayer (connections)
│       │   └── AnimationLayer (current flow)
│       └── InspectorPanel (right sidebar)
│           ├── ComponentProperties
│           ├── SimulationControls
│           └── Oscilloscope
```

### Circuit Graph Data Model

```typescript
interface CircuitGraph {
  components: Component[];
  nodes: Node[];
}

interface Component {
  id: string;
  type: 'resistor' | 'capacitor' | 'inductor' | 'battery' | 'ac_source' | 'ground';
  value: number;  // Resistance (Ω), capacitance (F), etc.
  position: { x: number; y: number };
  rotation: 0 | 90 | 180 | 270;
  terminals: [nodeId: string, nodeId: string];
}

interface Node {
  id: string;
  position: { x: number; y: number };
  connectedComponents: string[];
}

interface SimulationResult {
  timestamp: number;  // Simulation time
  nodeVoltages: Map<string, number>;  // Voltage at each node
  componentCurrents: Map<string, number>;  // Current through each component
}
```

## Simulation Integration

### Web Worker Communication

**Main Thread → Worker:**
- `INIT_CIRCUIT` - Send full circuit graph
- `UPDATE_COMPONENT` - Single component value changed
- `SET_SIMULATION_SPEED` - Adjust time step multiplier
- `PAUSE` / `RESUME` - Control simulation
- `RESET` - Return to t=0

**Worker → Main Thread:**
- `SIMULATION_FRAME` - Voltage/current values (60fps)
- `ERROR` - Invalid circuit topology
- `STEADY_STATE` - DC circuit converged

### Simulation Library Integration

Wrapper responsibilities:
- Translate our graph format to library format
- Extract results from library to our format
- Handle time-stepping for transient analysis
- Detect and report convergence failures

### Animation Strategy

Wire animation driven by simulation results:
- **Opacity:** Proportional to current magnitude
- **Animation speed:** Faster = higher current
- **Direction:** Arrows show current flow direction
- **Dashed line movement:** Creates flowing effect

Component labels update in real-time:
- Show voltage across terminals
- Show current through component
- Color-code based on power dissipation

## Backend Design

### API Endpoints

```
/api/v1
├── /auth
│   ├── POST /register
│   ├── POST /login
│   └── POST /refresh
├── /circuits
│   ├── GET /                 # List user's circuits
│   ├── POST /                # Create new circuit
│   ├── GET /:id              # Get circuit by ID
│   ├── PUT /:id              # Update circuit
│   ├── DELETE /:id           # Delete circuit
│   └── POST /:id/fork        # Clone circuit
├── /share
│   ├── POST /circuits/:id    # Generate shareable link
│   └── GET /:shareToken      # Access via public link
└── /users
    └── GET /me
```

### Database Schema

```prisma
model User {
  id        String    @id @default(cuid())
  email     String    @unique
  password  String    // bcrypt hashed
  name      String?
  circuits  Circuit[]
  createdAt DateTime  @default(now())
}

model Circuit {
  id          String   @id @default(cuid())
  title       String
  description String?
  data        Json     // Circuit graph
  thumbnail   String?  // Preview image

  userId      String
  user        User     @relation(fields: [userId], references: [id])

  isPublic    Boolean  @default(false)
  shareToken  String?  @unique
  forkedFrom  String?

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
  @@index([shareToken])
}
```

### Authentication

JWT-based authentication:
- Access token (15min expiry) - stored in memory
- Refresh token (7 days) - httpOnly cookie
- Automatic token refresh before expiry
- bcrypt password hashing

### Sharing Mechanism

**Private (default):** Only owner can access

**Public link:**
- Generate unique shareToken
- URL: `circuits/:id?share=:token`
- No authentication required
- Optional fork permission
- Token regeneration revokes old links

## Implementation Strategy: Vertical Slices

### Slice 1: Simple DC Circuit (Foundation)
**Components:** Battery, Resistor, Ground

**Deliverables:**
- ✅ Drag components from palette to canvas
- ✅ Wire components together by clicking terminals
- ✅ Calculate and display current (Ohm's law)
- ✅ Animate current flow in wires
- ✅ Edit component values in inspector
- ✅ Save/load circuits to backend
- ✅ User authentication working
- ✅ Share public links

**Timeline:** ~2-3 weeks side project time

**Value:** Working circuit simulator with full stack validated

### Slice 2: Add Capacitor (AC Capability)
**New:** Capacitor component

**Deliverables:**
- ✅ All Slice 1 features maintained
- ✅ Capacitor in component palette
- ✅ Time-stepping simulation (transient analysis)
- ✅ Current flow animates during charging/discharging
- ✅ Oscilloscope displays voltage over time
- ✅ Simulation speed controls (0.5x, 1x, 2x)

**Value:** Educational tool for RC circuits

### Slice 3: Add Inductor + AC Source
**New:** Inductor, AC voltage source

**Deliverables:**
- ✅ All previous features maintained
- ✅ AC source generates sine wave
- ✅ Inductor handles di/dt calculations
- ✅ Bidirectional current flow visualization
- ✅ Oscilloscope shows phase relationships
- ✅ Set AC frequency and amplitude

**Value:** Full AC/DC circuit simulator

### Slice 4: Enhanced UX
**New:** Quality-of-life features

**Deliverables:**
- ✅ Multi-select (drag box)
- ✅ Copy/paste components
- ✅ Undo/redo system
- ✅ Keyboard shortcuts
- ✅ Auto-wire routing around components
- ✅ Snap-to-grid toggle
- ✅ Circuit thumbnails in save list

**Value:** Polished professional feel

### Slice 5: Component Library Expansion
**New:** Switch, LED, Voltmeter, Ammeter

**Deliverables:**
- ✅ Each component simulates correctly
- ✅ Switch toggles circuit state
- ✅ LED lights with forward current
- ✅ Meters display measured values
- ✅ Appropriate animations

**Value:** Feature-complete basic simulator

**Good Stopping Points:** After any slice - each delivers independent value

## Error Handling

### Canvas/UI Errors

**Floating components:** Yellow warning, skip in simulation

**Voltage loops:** Red error outline, show modal explanation

**No ground reference:** Banner warning, auto-inject virtual ground

**Short circuits:** Allow with warning (educational value)

### Simulation Worker Errors

**Matrix singular:** Send specific error, suggest adding resistance

**Convergence failure:** Retry with smaller time step, then report error

**Numerical overflow:** Clamp values, send warning message

### Backend/API Errors

Standard error response:
```json
{
  "error": {
    "code": "CIRCUIT_NOT_FOUND",
    "message": "Circuit with id abc123 does not exist",
    "statusCode": 404
  }
}
```

**401 Unauthorized:** Redirect to login

**403 Forbidden:** Show "Circuit is private"

**409 Conflict:** Show diff, let user choose version

**429 Rate Limited:** Show cooldown timer

**500 Internal Error:** Log to monitoring, friendly message to user

## Testing Strategy

### Unit Tests (Vitest)
- Circuit graph parsing and validation
- Wire routing algorithms
- Coordinate transformations
- Zustand store actions
- **Target:** 80%+ coverage

### Component Tests (React Testing Library)
- Drag-and-drop interactions
- Wire drawing between terminals
- Property editor value updates
- Circuit save/load flows

### Integration Tests (Playwright)
- E2E: Register → Build circuit → Simulate → Save → Share
- Multi-browser: Chrome, Firefox, Safari
- Mobile viewport testing

### Simulation Validation
- RC charging curve vs analytical solution
- RLC resonant frequency: f = 1/(2π√LC)
- Voltage divider ratios
- Series/parallel resistor combinations

### Performance Tests
- 100-component circuit at 60fps
- Memory leak detection during long simulations
- Canvas animation maintains 60fps with 50+ components

## Deployment

### Hosting

**Frontend:** Vercel
- Free tier with unlimited bandwidth
- Auto-deploy on git push
- Preview deployments for PRs
- Global CDN

**Backend:** Railway or Render
- Free tier: 500 hours/month
- Managed PostgreSQL included
- Auto-deploy from GitHub
- Easy environment management

**Database:** PostgreSQL on Railway/Render
- Daily automated backups
- 7-day retention

### CI/CD Pipeline

GitHub Actions workflow:
1. Type checking (TypeScript)
2. Linting (ESLint)
3. Unit tests (Vitest)
4. E2E tests (Playwright)
5. Build verification
6. Auto-deploy on main branch

### Monitoring

**Error Tracking:** Sentry
- 5k errors/month free tier
- Frontend + backend integration
- Source maps for readable stacks

**Analytics:** Plausible or Umami
- Privacy-friendly, GDPR-compliant
- Track circuit saves, component usage
- No cookies required

**Performance:** Web Vitals (Vercel built-in)
- LCP: Canvas load time
- FID: Interaction responsiveness
- CLS: UI stability

### Environment Configuration

**Development:**
```env
VITE_API_URL=http://localhost:3001
DATABASE_URL=postgresql://localhost:5432/circuits_dev
JWT_SECRET=dev_secret
CORS_ORIGIN=http://localhost:5173
```

**Production:**
```env
VITE_API_URL=https://api.circuit-checker.com
DATABASE_URL=postgresql://...railway.app
JWT_SECRET=<secure-generated>
CORS_ORIGIN=https://circuit-checker.com
```

### Scaling Considerations

**Current (Free Tier):**
- Browser-based simulation (user's CPU)
- Single backend instance
- 1GB PostgreSQL

**When to Scale:**
- Frontend: >100k monthly users → Upgrade Vercel
- Backend: >1000 concurrent users → Horizontal scaling
- Database: >100k circuits → Read replicas

**Key Insight:** Running simulation in browser means computation scales with users automatically (their devices do the work). Backend only stores lightweight JSON data.

## Security Considerations

- **XSS Prevention:** Sanitize user circuit descriptions
- **CSRF Protection:** httpOnly cookies for refresh tokens
- **Rate Limiting:** 100 requests/15min per IP
- **SQL Injection:** Prisma parameterized queries
- **Password Security:** bcrypt with salt rounds
- **JWT Best Practices:** Short-lived access tokens, secure refresh
- **CORS:** Strict origin allowlist
- **HTTPS Only:** Force HTTPS in production

## Future Enhancements (Out of Scope for MVP)

- Transistors (BJT, MOSFET) and op-amps
- Digital logic gates and flip-flops
- Subcircuit/module system
- PCB layout view
- SPICE netlist import/export
- Collaborative editing (multiplayer)
- Mobile app (React Native)
- Educational tutorials/challenges
- Community marketplace for circuits
- Advanced analysis (frequency response, transient)

## Success Metrics

**Technical:**
- Simulation runs at 60fps for 100-component circuits
- Time to interactive < 3 seconds
- API response time < 200ms (p95)
- Zero data loss (backup/recovery working)

**User:**
- Circuit save rate > 20% (users find it valuable)
- Share link usage > 10% (users share creations)
- Return rate > 30% (users come back)
- Average session > 10 minutes (engaging experience)

## Risks & Mitigations

**Risk:** Simulation library limitations/bugs
**Mitigation:** Evaluate multiple libraries, have wrapper abstraction for swapping

**Risk:** Canvas performance on low-end devices
**Mitigation:** Performance budgets, fallback to simpler rendering

**Risk:** Scope creep during development
**Mitigation:** Strict vertical slice adherence, park future features

**Risk:** Side project abandonment
**Mitigation:** Each slice delivers value, clear stopping points

**Risk:** Concurrent editing conflicts
**Mitigation:** Last-write-wins for MVP, show diff on conflict

## Conclusion

This design provides a clear path to building a feature-rich circuit simulator as a sustainable side project. The vertical slice approach ensures consistent progress with working features at each milestone. The tech stack balances modern DX with minimal DevOps overhead. Browser-based simulation scales naturally with user growth while keeping infrastructure costs low.

**Next Steps:**
1. Set up monorepo structure with pnpm workspaces
2. Initialize React + Vite frontend
3. Initialize Express + Prisma backend
4. Begin Slice 1: Simple DC circuit implementation
