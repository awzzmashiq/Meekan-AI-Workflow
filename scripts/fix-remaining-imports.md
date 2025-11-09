# Fix Remaining @/ Imports

## Issue

Even after bulk find/replace, there are still many `@/` patterns because:

1. **Different import patterns** - Some use `@/providers/types`, `@/tools/file/types`, etc.
2. **Vite config has path aliases** - But they map `@` to `./src`, which doesn't work for `src/core` files
3. **Documentation files** - Many `.md` files contain `@/` in examples (these are OK)

## Critical Patterns Remaining

### Pattern 1: `@/providers/types`
```typescript
// From:
import type { ProviderId } from '@/providers/types'

// To:
import type { ProviderId } from '../../providers/types'
```

### Pattern 2: `@/tools/**/types`
```typescript
// From:
import type { FileParserOutput } from '@/tools/file/types'

// To:
import type { FileParserOutput } from '../../tools/file/types'
```

### Pattern 3: Other `@/tools/**`
```typescript
// From:
import { ... } from '@/tools/some-tool/utils'

// To:
import { ... } from '../../tools/some-tool/utils'
```

### Pattern 4: `@/providers/**` (not just utils)
```typescript
// From:
import { ... } from '@/providers/something'

// To:
import { ... } from '../../providers/something'
```

## VS Code Find/Replace (Regex Mode)

### Fix 1: Providers Types
```
Find: from ['"]@/providers/types['"]
Replace: from '../../providers/types'
```

### Fix 2: Tools Types (generic pattern)
```
Find: from ['"]@/tools/([^'"]+)['"]
Replace: from '../../tools/$1'
```

### Fix 3: Providers (other paths)
```
Find: from ['"]@/providers/([^'"]+)['"]
Replace: from '../../providers/$1'
```

## Files to Fix

Target directory: `meekan-ai-desktop/src/core`

**Important:** Only fix files in `src/core`, not documentation files in root!

## After Fixing

The executor should work! The path aliases in `vite.config.ts` are for the UI layer (React components), not the core engine.



































