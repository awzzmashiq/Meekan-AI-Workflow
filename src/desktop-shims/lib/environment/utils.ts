export async function getEnvironmentVariableKeys(_userId: string): Promise<{
  variableNames: string[]
  count: number
}> {
  return { variableNames: [], count: 0 }
}

export async function getPersonalAndWorkspaceEnv(
  _userId: string,
  _workspaceId?: string
): Promise<{
  personalEncrypted: Record<string, string>
  workspaceEncrypted: Record<string, string>
  personalDecrypted: Record<string, string>
  workspaceDecrypted: Record<string, string>
  conflicts: string[]
}> {
  return {
    personalEncrypted: {},
    workspaceEncrypted: {},
    personalDecrypted: {},
    workspaceDecrypted: {},
    conflicts: [],
  }
}

export async function getEffectiveDecryptedEnv(
  userId: string,
  workspaceId?: string
): Promise<Record<string, string>> {
  const { personalDecrypted, workspaceDecrypted } = await getPersonalAndWorkspaceEnv(
    userId,
    workspaceId
  )
  return { ...personalDecrypted, ...workspaceDecrypted }
}




