# Import Path Fix Progress

## ✅ Fixed Files

### Core Executor
- ✅ `executor/index.ts` - Main executor (fixed)
- ✅ `executor/resolver/resolver.ts` - Input resolver (fixed)
- ✅ `executor/handlers/agent/agent-handler.ts` - Agent handler (fixed)

### Blocks
- ✅ `blocks/index.ts` - Block index (fixed)
- ✅ `blocks/registry.ts` - Block registry (all imports fixed)

### Utilities Created
- ✅ `utils/logger.ts` - Logger utility
- ✅ `utils/env.ts` - Environment variables
- ✅ `utils/block-path-calculator.ts` - Block path calculator
- ✅ `utils/types.ts` - TraceSpan type
- ✅ `utils/mcp.ts` - MCP utilities
- ✅ `utils/urls.ts` - URL utilities
- ✅ `utils/variables.ts` - Variable manager
- ✅ `utils/references.ts` - Reference utilities
- ✅ `utils/triggers.ts` - Trigger aliases
- ✅ `utils/workflow-utils.ts` - Workflow utilities
- ✅ `stores/execution-store.ts` - Execution store
- ✅ `stores/console-store.ts` - Console store

## ⏳ Files Still Need Fixing

### Executor Handlers
- ⏳ `executor/handlers/**/*.ts` - All other handlers
- ⏳ `executor/utils/**/*.ts` - Utility files
- ⏳ `executor/path/path.ts` - Path tracker
- ⏳ `executor/loops/**/*.ts` - Loop manager
- ⏳ `executor/parallels/**/*.ts` - Parallel manager

### Blocks
- ⏳ `blocks/blocks/agent.ts` - Uses `../../stores/providers-store`
- ⏳ `blocks/blocks/**/*.ts` - Other block files with imports

### Other Core Files
- ⏳ `tools/**/*.ts` - Tool definitions
- ⏳ `providers/**/*.ts` - Provider implementations
- ⏳ `serializer/**/*.ts` - Serialization

## Common Import Patterns to Fix

### Pattern 1: @/blocks → ../blocks
```typescript
// Change:
import { getBlock } from '@/blocks'
// To:
import { getBlock } from '../blocks'
```

### Pattern 2: @/executor → relative path
```typescript
// Change:
import { BlockType } from '@/executor/consts'
// To:
import { BlockType } from '../consts'  // if in executor subdirectory
import { BlockType } from '../../executor/consts'  // if outside executor
```

### Pattern 3: @/lib → ../utils
```typescript
// Change:
import { createLogger } from '../../utils/logger'
// To:
import { createLogger } from '../utils/logger'
```

### Pattern 4: @/stores → ../stores
```typescript
// Change:
import { useExecutionStore } from '@/stores/execution/store'
// To:
import { useExecutionStore } from '../stores/execution-store'
```

### Pattern 5: @/providers → ../providers
```typescript
// Change:
import { executeProviderRequest } from '@/providers'
// To:
import { executeProviderRequest } from '../providers'
```

### Pattern 6: @/tools → ../tools
```typescript
// Change:
import { executeTool } from '@/tools'
// To:
import { executeTool } from '../tools'
```

### Pattern 7: @/serializer → ../serializer
```typescript
// Change:
import type { SerializedWorkflow } from '@/serializer/types'
// To:
import type { SerializedWorkflow } from '../serializer/types'
```

## Special Cases

### useProvidersStore
Many block files use `useProvidersStore`. For desktop, create a minimal version:

```typescript
// src/core/stores/providers-store.ts
class ProvidersStore {
  providers = {
    ollama: { models: [] },
    // ... other providers
  };
  getState() {
    return { providers: this.providers };
  }
}
export const useProvidersStore = new ProvidersStore();
```

### Components Imports
Block files may import UI components like `@/components/icons`. These need to be:
1. Extracted to a shared location, or
2. Removed if not critical for execution

## Automation Script

For bulk fixing, you can use find/replace in your editor or:

```powershell
# PowerShell script to fix common patterns
Get-ChildItem -Path "src\core" -Recurse -Filter "*.ts" | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $content = $content -replace "from '@/blocks'", "from '../blocks'"
    $content = $content -replace "from '@/blocks/", "from '../blocks/"
    $content = $content -replace "from '@/executor/", "from '../"
    $content = $content -replace "from '@/lib/", "from '../utils/"
    Set-Content -Path $_.FullName -Value $content
}
```

**Note**: Run this carefully and review changes!

## Next Steps

1. Fix remaining executor handlers
2. Fix block imports
3. Create minimal provider store
4. Test executor after fixes
5. Fix tools and providers imports

## Testing After Fixes

After fixing imports, test with:
```typescript
// test-executor.ts
import { Executor } from './src/core/executor';

const testWorkflow = {
  id: 'test',
  blocks: [],
  connections: []
};

const executor = new Executor({ workflow: testWorkflow });
```



































