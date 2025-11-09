# Core Engine Extraction Notes

## Extracted Directories

✅ **Completed Extraction:**
- `executor/` - Core workflow execution engine
- `blocks/` - All block definitions (80+ blocks)
- `serializer/` - Workflow serialization logic
- `tools/` - Tool system for agent blocks
- `providers/` - LLM provider integrations

## Next Steps: Fix Import Paths

The extracted code uses path aliases like `@/blocks`, `@/executor`, etc. These need to be fixed.

### Common Import Patterns to Fix:

1. **From Sim.ai path aliases to relative imports:**
   ```typescript
   // Change from:
   import { getBlock } from '@/blocks'
   import { Executor } from '@/executor'
   
   // To:
   import { getBlock } from '../blocks'
   import { Executor } from '../executor'
   ```

2. **From lib imports:**
   ```typescript
   // Change from:
   import { createLogger } from '../../utils/logger'
   
   // To: (create a minimal logger or adapt)
   // Create src/core/utils/logger.ts
   ```

### Files That Need Import Fixes:

#### Priority 1 (Critical):
- `src/core/executor/index.ts` - Main executor
- `src/core/executor/handlers/**/*.ts` - All handlers
- `src/core/blocks/index.ts` - Block registry
- `src/core/blocks/registry.ts` - Block registry

#### Priority 2 (Important):
- `src/core/executor/resolver/**/*.ts` - Input resolver
- `src/core/executor/utils/**/*.ts` - Utility functions
- `src/core/providers/**/*.ts` - Provider implementations

#### Priority 3 (Support):
- `src/core/tools/**/*.ts` - Tool definitions
- `src/core/serializer/**/*.ts` - Serialization

### Dependencies to Add:

Some extracted code may depend on Sim.ai-specific utilities:

1. **Logger** - Create minimal logger:
   ```typescript
   // src/core/utils/logger.ts
   export function createLogger(name: string) {
     return {
       info: (...args: any[]) => console.log(`[${name}]`, ...args),
       error: (...args: any[]) => console.error(`[${name}]`, ...args),
       warn: (...args: any[]) => console.warn(`[${name}]`, ...args),
     };
   }
   ```

2. **Environment variables** - Create config:
   ```typescript
   // src/core/utils/env.ts
   export function getEnv(key: string): string | undefined {
     // Read from config file or environment
     return process.env[key];
   }
   ```

3. **Stores** - Adapt Zustand stores:
   - `executionStore` - For execution state
   - `consoleStore` - For execution logs
   - Can use simplified versions for desktop

### Testing Strategy:

1. Create a minimal test workflow
2. Test executor in isolation
3. Fix imports incrementally
4. Test each block type as imports are fixed

### Automation Script:

Consider creating a script to automatically fix common import patterns:

```bash
# fix-imports.sh
find src/core -name "*.ts" -type f | xargs sed -i \
  -e 's/@\/blocks/..\/blocks/g' \
  -e 's/@\/executor/..\/executor/g' \
  -e 's/@\/tools/..\/tools/g'
```

Or use a TypeScript transformer tool.

## Current Status

- ✅ Core files extracted
- ⏳ Import paths need fixing
- ⏳ Dependencies need to be resolved
- ⏳ Testing needed



































