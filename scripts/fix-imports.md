# Import Path Fixing Guide

## Manual Process

Due to the complexity of import paths in the extracted code, a manual review and fix process is recommended.

## Common Patterns

### Pattern 1: @/ aliases → relative paths

**Find:**
```typescript
import { getBlock } from '@/blocks'
import { Executor } from '@/executor'
import { executeTool } from '@/tools'
```

**Replace with:**
```typescript
import { getBlock } from '../blocks'
import { Executor } from '../executor'
import { executeTool } from '../tools'
```

### Pattern 2: @/lib imports → create minimal utilities

**Find:**
```typescript
import { createLogger } from '../../utils/logger'
import { getEnv } from '@/lib/env'
```

**Replace with:**
```typescript
import { createLogger } from '../utils/logger'
import { getEnv } from '../utils/env'
```

## Files Created

Create these utility files to replace Sim.ai-specific utilities:

### src/core/utils/logger.ts
```typescript
export function createLogger(name: string) {
  return {
    info: (...args: any[]) => console.log(`[${name}]`, ...args),
    error: (...args: any[]) => console.error(`[${name}]`, ...args),
    warn: (...args: any[]) => console.warn(`[${name}]`, ...args),
    debug: (...args: any[]) => console.debug(`[${name}]`, ...args),
  };
}
```

### src/core/utils/env.ts
```typescript
export function getEnv(key: string): string | undefined {
  // For desktop, read from config or environment
  return process.env[key];
}
```

## Priority Fix Order

1. **executor/index.ts** - Main entry point
2. **blocks/registry.ts** - Block registry
3. **executor/handlers/** - Block handlers
4. **executor/resolver/** - Input resolver
5. **providers/** - LLM providers
6. **tools/** - Tool definitions



































