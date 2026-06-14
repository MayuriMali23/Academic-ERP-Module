const fs = require('fs');
const path = require('path');

const BACKEND_DIR = path.join(__dirname, 'backend');

// String replacement pairs
const replacements = [
    { search: /com\.iicmr\.eduportal/g, replace: 'com.cimdr.eduportal' },
    { search: /com\/iicmr\/eduportal/g, replace: 'com/cimdr/eduportal' },
    { search: /IICMR/g, replace: 'CIMDR' },
    { search: /iicmr/g, replace: 'cimdr' }
];

// Directories to process
const searchDirs = [
    path.join(BACKEND_DIR, 'src'),
    path.join(BACKEND_DIR, 'pom.xml'),
    path.join(BACKEND_DIR, 'README.md'),
    path.join(__dirname, 'prd.md')
];

function processPath(targetPath) {
    if (!fs.existsSync(targetPath)) return;
    
    const stat = fs.statSync(targetPath);
    if (stat.isDirectory()) {
        const files = fs.readdirSync(targetPath);
        for (const file of files) {
            processPath(path.join(targetPath, file));
        }
    } else if (stat.isFile()) {
        // Only process specific file extensions
        if (!/\.(java|xml|yml|yaml|properties|md|sql)$/.test(targetPath)) {
            return;
        }

        let content = fs.readFileSync(targetPath, 'utf8');
        let modified = false;

        for (const r of replacements) {
            if (content.match(r.search)) {
                content = content.replace(r.search, r.replace);
                modified = true;
            }
        }

        if (modified) {
            fs.writeFileSync(targetPath, content, 'utf8');
            console.log(`Updated file: ${targetPath}`);
        }
    }
}

// 1. Process files for string replacements
console.log('--- Starting string replacements ---');
for (const dir of searchDirs) {
    processPath(dir);
}

// 2. Rename directories
console.log('\n--- Starting directory renaming ---');
const dirToRenameMain = path.join(BACKEND_DIR, 'src', 'main', 'java', 'com', 'iicmr');
const dirTargetMain = path.join(BACKEND_DIR, 'src', 'main', 'java', 'com', 'cimdr');

const dirToRenameTest = path.join(BACKEND_DIR, 'src', 'test', 'java', 'com', 'iicmr');
const dirTargetTest = path.join(BACKEND_DIR, 'src', 'test', 'java', 'com', 'cimdr');

function renameDirIfExits(oldPath, newPath) {
    if (fs.existsSync(oldPath)) {
        fs.renameSync(oldPath, newPath);
        console.log(`Renamed directory: ${oldPath} -> ${newPath}`);
    } else {
        console.log(`Directory not found, skipping: ${oldPath}`);
    }
}

renameDirIfExits(dirToRenameMain, dirTargetMain);
renameDirIfExits(dirToRenameTest, dirTargetTest);

console.log('\n--- Done! ---');
