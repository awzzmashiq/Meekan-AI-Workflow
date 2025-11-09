const fs = require('fs')
const path = require('path')

const blocksDir = path.join(__dirname, '..', 'src', 'blocks', 'blocks')
const outputDir = path.join(__dirname, '..', 'src', 'ui', 'desktop', 'data')

function readMetadata(filePath) {
  const content = fs.readFileSync(filePath, 'utf8')
  const pick = (regex, fallback = '') => {
    const match = content.match(regex)
    return match && match[1] ? match[1].trim() : fallback
  }

  const type = pick(/type:\s*['"]([^'"]+)['"]/)
  const name = pick(/name:\s*['"]([^'"]+)['"]/, type)
  const description = pick(/description:\s*['"]([^'"]+)['"]/, '')
  const category = pick(/category:\s*['"]([^'"]+)['"]/, 'blocks')
  const docsLink = pick(/docsLink:\s*['"]([^'"]+)['"]/, '')
  const bgColor = pick(/bgColor:\s*['"]([^'"]+)['"]/, 'rgba(15,23,42,0.9)')

  return { type, name, description, category, docsLink, bgColor }
}

function generateCatalog() {
  const files = fs.readdirSync(blocksDir).filter((file) => file.endsWith('.ts'))
  const entries = files.map((file) => {
    const metadata = readMetadata(path.join(blocksDir, file))
    if (!metadata.type) {
      metadata.type = path.basename(file, '.ts')
    }
    if (!metadata.name) {
      metadata.name = metadata.type
    }
    return metadata
  })

  fs.mkdirSync(outputDir, { recursive: true })
  fs.writeFileSync(
    path.join(outputDir, 'block-catalog.json'),
    JSON.stringify(entries, null, 2),
    'utf8'
  )
  console.log(`Generated block catalog with ${entries.length} entries.`)
}

generateCatalog()

