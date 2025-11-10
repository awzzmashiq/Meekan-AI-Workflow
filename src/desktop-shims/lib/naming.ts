const DEFAULT_NAMES = ['Aurora Workflow', 'Nebula Flow', 'Luminous Path']

export interface NameableEntity {
  name: string
}

export function generateIncrementalName<T extends NameableEntity>(existing: T[], prefix: string): string {
  const usedNumbers = existing
    .map((entity) => {
      const match = entity.name.match(new RegExp(`^${prefix} (\\d+)$`))
      return match ? Number.parseInt(match[1], 10) : null
    })
    .filter((value): value is number => value !== null)

  const next = usedNumbers.length > 0 ? Math.max(...usedNumbers) + 1 : 1
  return `${prefix} ${next}`
}

export function generateWorkspaceName(): string {
  return generateIncrementalName([], 'Workspace')
}

export function generateFolderName(): string {
  return generateIncrementalName([], 'Folder')
}

export function generateWorkflowName(): string {
  return DEFAULT_NAMES[0]
}

export function generateCreativeWorkflowName(): string {
  return generateRandomName()
}

export function generateRandomName(): string {
  const index = Math.floor(Math.random() * DEFAULT_NAMES.length)
  return DEFAULT_NAMES[index]
}
