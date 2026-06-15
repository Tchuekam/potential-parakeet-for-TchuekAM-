const fs = require('fs');
const path = require('path');

const IGNORE_DIRS = new Set([
  'node_modules', '.git', '.github', '.husky', 'dist', 'out', 'build', 'coverage', '.aionui', '.claude', '.gemini', '.oxfmtrc.json', '.oxlintrc.json'
]);

const IGNORE_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.ico', '.icns', '.dmg', '.exe', '.deb', '.rpm', 
  '.zip', '.pdf', '.lock', '.bun', '.sqlite', '.db', '.woff', '.woff2', '.ttf', 
  '.mp3', '.mp4', '.svg', '.wav', '.plist', '.patch'
]);

const REPLACEMENTS = [
  { pattern: /https:\/\/github\.com\/iOfficeAI\/TchuekamUI/g, replacement: 'https://github.com/Tchuekam' },
  { pattern: /Aion CLI/g, replacement: 'Tchuekam CLI' },
  { pattern: /aion CLI/g, replacement: 'tchuekam CLI' }
];

function processFile(filePath) {
  try {
    const ext = path.extname(filePath).toLowerCase();
    if (IGNORE_EXTS.has(ext)) return;
    
    // We only process if it seems like a text file or has no extension
    const content = fs.readFileSync(filePath, 'utf8');
    let newContent = content;

    for (const { pattern, replacement } of REPLACEMENTS) {
      newContent = newContent.replace(pattern, replacement);
    }

    if (newContent !== content) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`Updated: ${filePath}`);
    }
  } catch (err) {
    console.error(`Error processing file ${filePath}: ${err.message}`);
  }
}

function processDirectory(dirPath) {
  let entries = [];
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true });
  } catch (err) {
    console.error(`Error reading dir ${dirPath}: ${err.message}`);
    return;
  }

  const isRoot = dirPath === rootDir;

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    
    if (entry.isDirectory()) {
      if (isRoot && IGNORE_DIRS.has(entry.name)) {
        continue;
      }
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'out' || entry.name === 'build' || entry.name === '.git') {
        continue;
      }
      processDirectory(fullPath);
    } else if (entry.isFile()) {
      // Avoid modifying this script itself
      if (entry.name !== 'rename_script.js') {
        processFile(fullPath);
      }
    }
  }
}

const rootDir = process.cwd();
console.log(`Starting bulk rename in: ${rootDir}`);
processDirectory(rootDir);
console.log('Done!');
