# Circuit Checker

An interactive web-based circuit simulator inspired by [EveryCircuit](https://everycircuit.com/). Build, simulate, and visualize electrical circuits in real-time with animated current flow and oscilloscope displays.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Status](https://img.shields.io/badge/status-in%20development-yellow.svg)

## Features

- **Drag-and-drop circuit building** - Intuitive component palette with resistors, capacitors, inductors, and more
- **Real-time simulation** - Watch circuits come alive with animated current flow
- **DC and AC analysis** - Support for both steady-state and transient circuit analysis
- **Interactive oscilloscope** - Visualize voltage and current waveforms over time
- **Cloud storage** - Save circuits to your account and access them anywhere
- **Shareable links** - Share your circuits with a single URL
- **Fork and remix** - Clone and modify circuits from the community

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Canvas | Konva.js (react-konva) |
| State | Zustand |
| Backend | Express, TypeScript |
| Database | PostgreSQL, Prisma |
| Simulation | Web Worker + circuit-simulator-js |

## Project Structure

```
circuit-checker/
├── apps/
│   ├── web/          # React frontend
│   └── api/          # Express backend
├── packages/
│   ├── shared/       # Shared types and utilities
│   └── simulator/    # Circuit simulation engine
└── docs/
    └── plans/        # Design documents
```

## Getting Started

### Prerequisites

- **Node.js** 18.0.0 or higher
- **pnpm** 8.15.0 or higher (automatically enforced via `packageManager` field)
- **PostgreSQL** 14+ (required when database features are implemented)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/circuit-checker.git
cd circuit-checker

# Install dependencies across all workspace packages
pnpm install

# Set up environment variables (when needed)
# cp apps/api/.env.example apps/api/.env
# cp apps/web/.env.example apps/web/.env
```

The monorepo includes:
- `apps/web` - React 18 + Vite + TypeScript frontend
- `apps/api` - Express + TypeScript backend
- `packages/shared` - Shared types and utilities
- `packages/simulator` - Circuit simulation engine

### Development

```bash
# Run all apps in development mode (parallel execution)
pnpm dev

# Build all packages
pnpm build

# Run all tests across the monorepo
pnpm test

# Run tests in watch mode
pnpm test:watch

# Type check all packages
pnpm typecheck

# Lint all packages
pnpm lint

# Auto-fix linting issues
pnpm lint:fix

# Format code with Prettier
pnpm format

# Check code formatting
pnpm format:check

# Clean all build artifacts and node_modules
pnpm clean
```

### Working with Individual Packages

```bash
# Run commands in a specific package
pnpm --filter @circuit-checker/web dev
pnpm --filter @circuit-checker/api test
pnpm --filter @circuit-checker/shared build

# Or navigate to the package directory
cd apps/web
pnpm dev
```

## Supported Components

### Current (v1 Scope)

| Component | Symbol | Description |
|-----------|--------|-------------|
| Resistor | R | Fixed resistance |
| Capacitor | C | Stores charge |
| Inductor | L | Stores magnetic energy |
| DC Source | V | Constant voltage |
| AC Source | ~ | Sinusoidal voltage |
| Ground | ⏚ | Reference node |

### Planned

- Switch
- LED
- Voltmeter / Ammeter
- Transistors (BJT, MOSFET)
- Op-amps

## Architecture

The simulator uses a three-layer architecture:

1. **Canvas Layer** - React + Konva.js handles all visual rendering and user interaction
2. **Simulation Engine** - Runs in a Web Worker to keep UI responsive during complex calculations
3. **Backend API** - Express server handles authentication, storage, and sharing

```
User Interaction → Canvas → Simulation Worker → Results → Animated Canvas
                                    ↓
                              Backend Storage
```

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Roadmap

### Infrastructure
- [x] Design document
- [x] **Monorepo setup** - pnpm workspaces, TypeScript, ESLint, Prettier, Vitest
- [x] **CI/CD** - GitHub Actions for type-checking, linting, and testing
- [ ] Database schema and Prisma setup
- [ ] Authentication system

### Features
- [ ] **Slice 1:** Basic DC circuit (resistor + battery)
- [ ] **Slice 2:** Add capacitor + oscilloscope
- [ ] **Slice 3:** Add inductor + AC source
- [ ] **Slice 4:** Enhanced UX (undo/redo, keyboard shortcuts)
- [ ] **Slice 5:** Expanded component library

See the [design document](docs/plans/2026-01-16-circuit-simulator-design.md) for detailed implementation plans.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Inspired by [EveryCircuit](https://everycircuit.com/)
- Circuit simulation algorithms based on Modified Nodal Analysis (MNA)
- Built with [React](https://react.dev/), [Konva.js](https://konvajs.org/), and [Prisma](https://www.prisma.io/)
