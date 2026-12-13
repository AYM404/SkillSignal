import { existsSync } from 'node:fs'
const [major, minor] = process.versions.node.split('.').map(Number)
if (!((major === 20 && minor >= 19) || (major === 22 && minor >= 13) || major > 22)) {
  console.error('Install Node 22.13 or newer from nodejs.org and reopen the terminal.')
  process.exitCode = 1
} else if (!existsSync('node_modules/vite/package.json')) {
  console.error('Run npm ci in the project folder first.')
  process.exitCode = 1
} else console.log('Node ' + process.version + ' ready. Run npm run dev or npm run build.')
