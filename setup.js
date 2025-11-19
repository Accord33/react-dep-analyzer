import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// インストール先のプロジェクトルートを取得
// process.env.INIT_CWD は npm install を実行したディレクトリのパスです
const projectRoot = process.env.INIT_CWD || path.resolve(__dirname, '../../');

// --- 1. 設定ファイル (analyzer.config.json) の自動コピー ---
const templatePath = path.join(__dirname, 'analyzer.config.json');
const destConfigPath = path.join(projectRoot, 'analyzer.config.json');

if (fs.existsSync(templatePath) && !fs.existsSync(destConfigPath)) {
    try {
        fs.copyFileSync(templatePath, destConfigPath);
        console.log('✅  analyzer.config.json has been created in your project root.');
    } catch (e) {
        console.error('⚠️  Failed to create analyzer.config.json:', e.message);
    }
}

// --- 2. package.json への scripts 自動追加 ---
const packageJsonPath = path.join(projectRoot, 'package.json');

if (fs.existsSync(packageJsonPath)) {
    try {
        const pkgData = fs.readFileSync(packageJsonPath, 'utf-8');
        const pkg = JSON.parse(pkgData);

        // scripts フィールドが存在しない場合は作成
        pkg.scripts = pkg.scripts || {};

        // "analyze" コマンドがまだ定義されていない場合のみ追加
        if (!pkg.scripts.analyze) {
            // デフォルトでカレントディレクトリ (.) を対象にする
            pkg.scripts.analyze = "analyze .";

            // ファイルに書き込み（インデント幅は2スペース）
            fs.writeFileSync(packageJsonPath, JSON.stringify(pkg, null, 2) + '\n');
            console.log('✅  Added "analyze" script to your package.json.');
            console.log('👉  You can now run: npm run analyze');
        } else {
            console.log('ℹ️   "analyze" script already exists in package.json. Skipped auto-add.');
        }
    } catch (e) {
        console.error('⚠️  Failed to update package.json:', e.message);
    }
} else {
    console.warn('⚠️  Could not find package.json in the project root.');
}