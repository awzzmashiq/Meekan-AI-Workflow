# Bulk Fix Script for Block Files

## Common Patterns in Block Files

Most block files need these fixes:

### Pattern 1: useProvidersStore
```typescript
// From:
import { useProvidersStore } from '../../stores/providers-store'

// To:
import { useProvidersStore } from '../../stores/providers-store'
```

### Pattern 2: isHosted
```typescript
// From:
import { isHosted } from '../../utils/environment'

// To:
import { isHosted } from '../../utils/environment'
```

### Pattern 3: createLogger
```typescript
// From:
import { createLogger } from '../../utils/logger'

// To:
import { createLogger } from '../../utils/logger'
```

### Pattern 4: BlockConfig and types
```typescript
// From:
import type { BlockConfig } from '../types'
import { AuthMode } from '../types'

// To:
import type { BlockConfig } from '../types'
import { AuthMode } from '../types'
```

### Pattern 5: Providers utils
```typescript
// From:
import { ... } from '../../providers/utils'

// To:
import { ... } from '../../providers/utils'
```

### Pattern 6: Tools types
```typescript
// From:
import type { ToolResponse } from '../../tools/types'

// To:
import type { ToolResponse } from '../../tools/types'
```

### Pattern 7: Icon components
```typescript
// From:
import { SomeIcon } from '../../utils/components'

// To: (use stub or remove)
// import { SomeIcon } from '../../utils/components'
```

## VS Code Find/Replace Strategy

Use these patterns in VS Code (Find in Files, regex mode enabled):

### Find/Replace 1: Providers Store
```
Find: from ['"]../../stores/providers-store['"]
Replace: from '../../stores/providers-store'
```

### Find/Replace 2: Environment
```
Find: from ['"]../../utils/environment['"]
Replace: from '../../utils/environment'
```

### Find/Replace 3: Logger
```
Find: from ['"]@/lib/logs/console/logger['"]
Replace: from '../../utils/logger'
```

### Find/Replace 4: Blocks Types
```
Find: from ['"]@/blocks/types['"]
Replace: from '../types'
```

### Find/Replace 5: Providers Utils
```
Find: from ['"]@/providers/utils['"]
Replace: from '../../providers/utils'
```

### Find/Replace 6: Tools Types
```
Find: from ['"]@/tools/types['"]
Replace: from '../../tools/types'
```

## Files to Fix

Run these fixes in the `meekan-ai-desktop/src/core/blocks/blocks/` directory.

After fixing, check for any remaining `@/` imports and fix them manually.



































