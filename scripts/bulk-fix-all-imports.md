# Comprehensive Import Fix Guide

## Why There Are Still @/ Patterns

1. **Vite path aliases don't apply to core engine** - The `@` alias in `vite.config.ts` maps to `./src`, but the core engine uses relative imports
2. **Specific patterns** - Patterns like `@/providers/types` and `@/tools/file/types` need separate fixes
3. **Documentation files** - Many `.md` files contain `@/` in examples (these are OK, not source code)

## Quick Fix: Run PowerShell Script

**Windows PowerShell:**
```powershell
cd "C:\Users\ashiq\Meekan AI\meekan-ai-desktop"
.\scripts\bulk-fix-remaining-imports.ps1
```

This will automatically fix all remaining `@/` patterns in `src/core`.

## Manual Fix Patterns

If you prefer to fix manually, use these VS Code Find/Replace patterns (Regex mode):

### Pattern 1: Providers Types
```
Find: from ['"]@/providers/types['"]
Replace: from '../../providers/types'
```

### Pattern 2: Any Providers Path
```
Find: from ['"]@/providers/([^'"]+)['"]
Replace: from '../../providers/$1'
```

### Pattern 3: Any Tools Path
```
Find: from ['"]@/tools/([^'"]+)['"]
Replace: from '../../tools/$1'
```

### Pattern 4: Executor (for files outside executor)
```
Find: from ['"]@/executor/([^'"]+)['"]
Replace: from '../../executor/$1'
```

### Pattern 5: Serializer
```
Find: from ['"]@/serializer/([^'"]+)['"]
Replace: from '../../serializer/$1'
```

### Pattern 6: Blocks (for files outside blocks)
```
Find: from ['"]@/blocks/([^'"]+)['"]
Replace: from '../../blocks/$1'
```

## Important Notes

1. **Target directory**: Only fix files in `meekan-ai-desktop/src/core`
2. **Exclude test files**: `.test.ts` files can be fixed later
3. **Documentation**: Don't fix `.md` files - they're just documentation
4. **Relative paths**: After fixing, some paths might need adjustment based on file location

## After Running Script

1. Check for any compilation errors
2. Fix any incorrect relative paths manually
3. Test the executor import:
   ```typescript
   import { Executor } from './src/core/executor';
   ```

## Verification

After fixing, search for remaining `@/` in `src/core`:
- In VS Code: Search for `@/` in `src/core` folder
- Should show mostly `.md` files and test files



































