#!/usr/bin/env node

import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import {
  InstallConflictError,
  installCompanion,
} from '../src/installer.js'

const packageJsonPath = fileURLToPath(new URL('../package.json', import.meta.url))

function printHelp() {
  console.log(`Modify for OpenCode

Install an optional /modify command and modify-frontend skill.

Usage:
  modify-opencode init [options]

Options:
  -g, --global   Install into ~/.config/opencode instead of this project
  -f, --force    Replace existing files at the exact install destinations
      --dry-run  Show the files that would be installed without writing them
  -h, --help     Show this help
  -v, --version  Show the package version`)
}

function parseArgs(argv) {
  const options = {
    command: 'help',
    global: false,
    force: false,
    dryRun: false,
  }

  const positional = []

  for (const arg of argv) {
    if (arg === '-g' || arg === '--global') {
      options.global = true
    } else if (arg === '-f' || arg === '--force') {
      options.force = true
    } else if (arg === '--dry-run') {
      options.dryRun = true
    } else if (arg === '-h' || arg === '--help') {
      options.command = 'help'
    } else if (arg === '-v' || arg === '--version') {
      options.command = 'version'
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`)
    } else {
      positional.push(arg)
    }
  }

  if (positional.length === 1) options.command = positional[0]
  if (positional.length > 1) throw new Error('Only one command is supported at a time.')

  return options
}

async function printVersion() {
  const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf8'))
  console.log(packageJson.version)
}

async function run() {
  const options = parseArgs(process.argv.slice(2))

  if (options.command === 'help') {
    printHelp()
    return
  }

  if (options.command === 'version') {
    await printVersion()
    return
  }

  if (options.command !== 'init') {
    throw new Error(`Unknown command: ${options.command}`)
  }

  const result = await installCompanion({
    cwd: process.cwd(),
    global: options.global,
    force: options.force,
    dryRun: options.dryRun,
  })

  console.log(options.dryRun ? 'Dry run complete. No files were written.' : 'Modify for OpenCode installed.')
  console.log(`Target: ${result.root}`)
  result.files.forEach((file) => console.log(`  ${options.dryRun ? 'would write' : 'wrote'} ${file}`))

  if (!options.dryRun) {
    console.log('\nNext: open OpenCode in your project, type /modify, and paste the prompt copied from Modify.')
  }
}

run().catch((error) => {
  if (error instanceof InstallConflictError) {
    console.error('Install stopped because these files already exist:')
    error.conflicts.forEach((file) => console.error(`  ${file}`))
    console.error('Run again with --force only if you want to replace those exact files.')
  } else {
    console.error(error.message)
  }
  process.exitCode = 1
})
