import { access, copyFile, mkdir } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const templateRoot = fileURLToPath(new URL('../templates/', import.meta.url))

const manifest = [
  {
    source: 'commands/modify.md',
    destination: 'commands/modify.md',
  },
  {
    source: 'skills/modify-frontend/SKILL.md',
    destination: 'skills/modify-frontend/SKILL.md',
  },
]

export class InstallConflictError extends Error {
  constructor(conflicts) {
    super('OpenCode companion files already exist.')
    this.name = 'InstallConflictError'
    this.conflicts = conflicts
  }
}

async function pathExists(path) {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

export function resolveInstallRoot({ cwd = process.cwd(), global = false, home = homedir() } = {}) {
  return global ? join(home, '.config', 'opencode') : join(cwd, '.opencode')
}

export async function installCompanion({
  cwd = process.cwd(),
  global = false,
  home = homedir(),
  force = false,
  dryRun = false,
} = {}) {
  const root = resolveInstallRoot({ cwd, global, home })
  const entries = manifest.map((entry) => ({
    source: join(templateRoot, entry.source),
    destination: join(root, entry.destination),
  }))

  const conflicts = []
  for (const entry of entries) {
    if (await pathExists(entry.destination)) conflicts.push(entry.destination)
  }

  if (conflicts.length && !force) {
    throw new InstallConflictError(conflicts)
  }

  if (!dryRun) {
    for (const entry of entries) {
      await mkdir(dirname(entry.destination), { recursive: true })
      await copyFile(entry.source, entry.destination)
    }
  }

  return {
    root,
    files: entries.map((entry) => entry.destination),
  }
}
