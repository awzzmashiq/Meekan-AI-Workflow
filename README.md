# Meekan AI Desktop

Desktop workflow automation application built with Electron, React, and Vite.

## Development

### Prerequisites
- Node.js 20+
- npm or bun

### Install Dependencies
```bash
npm install
```

### Run Development Mode
```bash
# Terminal 1: Start Vite dev server
npm run dev

# Terminal 2: Start Electron
npm run electron:dev
```

Or use the combined command:
```bash
npm run electron:dev
```

### Build
```bash
# Build for production
npm run build

# Package for current platform
npm run package

# Package for specific platform
npm run package:win    # Windows
npm run package:mac    # macOS
npm run package:linux   # Linux
```

## Project Structure

```
meekan-ai-desktop/
├── electron/           # Electron main process
│   ├── main.js        # Main process entry
│   └── preload.js     # Preload script
├── src/
│   ├── core/          # Extracted Sim.ai core engine
│   │   ├── executor/  # Workflow execution engine
│   │   ├── blocks/    # Block definitions
│   │   ├── serializer/# Workflow serialization
│   │   ├── tools/     # Tool system
│   │   └── providers/ # LLM providers
│   ├── ui/            # React UI components
│   │   ├── components/# UI components
│   │   └── stores/    # Zustand stores
│   ├── shared/        # Environment-agnostic modules mirrored from Sim (import via @shared/*)
│   ├── desktop-shims/ # Desktop-specific adapters and browser-only facades
│   └── services/      # Desktop services
│       └── database.ts# SQLite wrapper
├── database/          # Database schema
└── dist-electron/     # Built application
```

## Features

- ✅ Workflow execution engine (from Sim.ai)
- ✅ Visual workflow editor (ReactFlow)
- ✅ 80+ pre-built blocks
- ✅ SQLite database for local storage
- ✅ Desktop notifications
- ✅ File system integration
- ✅ Offline mode support

## License

Apache-2.0



































