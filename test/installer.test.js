import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  InstallConflictError,
  installCompanion,
  resolveInstallRoot,
} from '../src/installer.js'

async function withTempDirectory(run) {
  const directory = await mkdtemp(join(tmpdir(), 'modify-opencode-'))
  try {
    await run(directory)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

test('installs the command and skill into the current project', async () => {
  await withTempDirectory(async (cwd) => {
    const result = await installCompanion({ cwd })
    const command = await readFile(join(cwd, '.opencode/commands/modify.md'), 'utf8')
    const skill = await readFile(join(cwd, '.opencode/skills/modify-frontend/SKILL.md'), 'utf8')

    assert.equal(result.root, join(cwd, '.opencode'))
    assert.match(command, /\$ARGUMENTS/)
    assert.match(command, /Use the `modify-frontend` skill/)
    assert.match(skill, /^name: modify-frontend$/m)
    assert.match(skill, /Requested Changes For This Target/)
  })
})

test('dry run reports destinations without writing files', async () => {
  await withTempDirectory(async (cwd) => {
    const result = await installCompanion({ cwd, dryRun: true })

    assert.equal(result.files.length, 2)
    await assert.rejects(readFile(join(cwd, '.opencode/commands/modify.md'), 'utf8'))
  })
})

test('protects existing files unless force is explicit', async () => {
  await withTempDirectory(async (cwd) => {
    await installCompanion({ cwd })
    const commandPath = join(cwd, '.opencode/commands/modify.md')
    await writeFile(commandPath, 'user-owned command\n')

    await assert.rejects(
      installCompanion({ cwd }),
      (error) => error instanceof InstallConflictError && error.conflicts.includes(commandPath),
    )
    assert.equal(await readFile(commandPath, 'utf8'), 'user-owned command\n')

    await installCompanion({ cwd, force: true })
    assert.match(await readFile(commandPath, 'utf8'), /\$ARGUMENTS/)
  })
})

test('supports an isolated global install root', async () => {
  await withTempDirectory(async (home) => {
    const root = resolveInstallRoot({ global: true, home })
    const result = await installCompanion({ global: true, home })

    assert.equal(result.root, root)
    assert.match(
      await readFile(join(home, '.config/opencode/skills/modify-frontend/SKILL.md'), 'utf8'),
      /# Modify Frontend/,
    )
  })
})
