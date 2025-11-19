#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { program } from 'commander';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// デフォルト設定
let VALID_EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js'];

// グローバル変数
let PROJECT_ROOT = process.cwd();

// --- 引数処理 ---
program
    .name('analyze')
    .description('Generate Mermaid dependency graph')
    .argument('<directory>', 'Target directory to analyze')
    .action((directory) => {
        PROJECT_ROOT = path.resolve(directory);
    });

program.parse(process.argv);

// --- 設定ファイルの読み込み ---
const configPath = path.join(PROJECT_ROOT, 'analyzer.config.json');

if (fs.existsSync(configPath)) {
    try {
        const configData = fs.readFileSync(configPath, 'utf-8');
        const config = JSON.parse(configData);

        if (config.extensions && Array.isArray(config.extensions)) {
            VALID_EXTENSIONS = config.extensions;
            console.log('⚙️  Loaded configuration from analyzer.config.json');
            console.log(`   Extensions: ${VALID_EXTENSIONS.join(', ')}`);
        }
    } catch (e) {
        console.warn('⚠️  Found analyzer.config.json but failed to parse it. Using defaults.');
    }
} else {
    console.log('ℹ️  No analyzer.config.json found. Using default extensions.');
}

// --- 以下、ロジック（変更なし部分） ---

function getAllFiles(dirPath, arrayOfFiles = []) {
    if (!fs.existsSync(dirPath)) return arrayOfFiles;

    const files = fs.readdirSync(dirPath);

    files.forEach((file) => {
        const fullPath = path.join(dirPath, file);
        if (fs.statSync(fullPath).isDirectory()) {
            arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
        } else {
            if (VALID_EXTENSIONS.some((ext) => file.endsWith(ext))) {
                arrayOfFiles.push(fullPath);
            }
        }
    });

    return arrayOfFiles;
}

function getBaseFile(baseDir) {
    let targetDir = path.join(baseDir, 'src/app');
    if (!fs.existsSync(targetDir)) {
        targetDir = path.join(baseDir, 'src');
    }
    if (!fs.existsSync(targetDir)) {
        console.error(`Error: 'src/app' or 'src' directory not found in ${baseDir}.`);
        return [];
    }
    console.log(`Analyzing directory: ${targetDir}`);
    return getAllFiles(targetDir);
}

function isLocalImport(importPath) {
    return (
        importPath.startsWith('.') ||
        importPath.startsWith('..') ||
        importPath.startsWith('@/')
    );
}

function resolveFilePath(baseDir, relativePath) {
    let targetPath = '';

    if (relativePath.startsWith('@/')) {
        const srcSubpath = relativePath.replace('@/', 'src/');
        targetPath = path.normalize(path.join(PROJECT_ROOT, srcSubpath));
    } else {
        targetPath = path.normalize(path.join(baseDir, relativePath));
    }

    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
        return targetPath;
    }

    for (const ext of VALID_EXTENSIONS) {
        const pathWithExt = targetPath + ext;
        if (fs.existsSync(pathWithExt) && fs.statSync(pathWithExt).isFile()) {
            return pathWithExt;
        }
    }

    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
        for (const ext of VALID_EXTENSIONS) {
            const indexPath = path.join(targetPath, 'index' + ext);
            if (fs.existsSync(indexPath) && fs.statSync(indexPath).isFile()) {
                return indexPath;
            }
        }
    }
    return null;
}

function extractFromPaths(filename) {
    const patternImport = /from\s+["']([^"']+)["']/g;
    const patternDynamic = /import\s*\(\s*["']([^"']+)["']\s*\)/g;
    try {
        const content = fs.readFileSync(filename, 'utf-8');
        const paths = [];
        let match;
        while ((match = patternImport.exec(content)) !== null) paths.push(match[1]);
        while ((match = patternDynamic.exec(content)) !== null) paths.push(match[1]);
        return paths.filter(isLocalImport);
    } catch (e) {
        return [];
    }
}

function recursionAnalyze(componentList, files) {
    for (const currentFile of files) {
        if (!(currentFile in componentList)) {
            if (!fs.existsSync(currentFile)) {
                componentList[currentFile] = [];
                continue;
            }
            const rawImports = extractFromPaths(currentFile);
            const resolvedFiles = [];
            const currentDir = path.dirname(currentFile);
            for (const importPath of rawImports) {
                const realPath = resolveFilePath(currentDir, importPath);
                if (realPath) resolvedFiles.push(path.resolve(realPath));
            }
            const uniqueResolved = [...new Set(resolvedFiles)];
            componentList[currentFile] = uniqueResolved;
            recursionAnalyze(componentList, uniqueResolved);
        }
    }
    return componentList;
}

function generateMermaidLines(data) {
    if (Object.keys(data).length === 0) return [];
    const allPaths = new Set(Object.keys(data));
    Object.values(data).forEach((deps) => deps.forEach((d) => allPaths.add(d)));
    const pathList = Array.from(allPaths);
    const pathToId = {};
    pathList.forEach((p, i) => { pathToId[p] = `N${i}`; });
    const mermaidLines = ['graph LR'];
    for (const [src, targets] of Object.entries(data)) {
        const srcId = pathToId[src] || 'Unknown';
        let srcLabel = path.relative(PROJECT_ROOT, src).replace(/\\/g, '/');
        if (targets && targets.length > 0) {
            for (const target of targets) {
                const targetId = pathToId[target] || 'Unknown';
                let targetLabel = path.relative(PROJECT_ROOT, target).replace(/\\/g, '/');
                mermaidLines.push(`    ${srcId}["${srcLabel}"] --> ${targetId}["${targetLabel}"]`);
            }
        } else {
            mermaidLines.push(`    ${srcId}["${srcLabel}"]`);
        }
    }
    return mermaidLines;
}

function generateMermaidFile(data, outputFilename = 'dependencies.mmd') {
    const lines = generateMermaidLines(data);
    const content = '```mermaid\n' + lines.join('\n') + '\n```';
    fs.writeFileSync(outputFilename, content, 'utf-8');
    console.log(`Successfully generated '${outputFilename}'`);
}

function generateMermaidUrl(data) {
    const lines = generateMermaidLines(data);
    const mermaidCode = lines.join('\n');
    const state = { code: mermaidCode, mermaid: { theme: 'default' }, autoSync: true, updateDiagram: true };
    const jsonStr = JSON.stringify(state);
    const base64Str = Buffer.from(jsonStr).toString('base64');
    const url = `https://mermaid.live/edit#${base64Str}`;
    console.log('\n' + '='.repeat(30));
    console.log('Mermaid Live Editor Link:');
    console.log('='.repeat(30));
    console.log(url);
    console.log('='.repeat(30) + '\n');
}

// --- Main Execution ---

console.log(`Project Root: ${PROJECT_ROOT}`);

const entryFiles = getBaseFile(PROJECT_ROOT);

if (entryFiles.length === 0) {
    console.log("No suitable files found in 'src/app' or 'src'.");
} else {
    console.log(`Found ${entryFiles.length} files to start analysis.`);
    const componentList = {};
    recursionAnalyze(componentList, entryFiles);
    const outputPath = path.join(PROJECT_ROOT, 'dependencies.md');
    generateMermaidFile(componentList, outputPath);
    generateMermaidUrl(componentList);
}