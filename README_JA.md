# React Dependency Analyzer

[![npm version](https://badge.fury.io/js/%40[YOUR_USERNAME]%2Freact-dep-analyzer.svg)](https://badge.fury.io/js/%40[YOUR_USERNAME]%2Freact-dep-analyzer)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **React & Next.js のコンポーネント依存関係を瞬時に可視化**

React/Next.js プロジェクトのコンポーネント構造を再帰的に解析し、**Mermaid.js** による依存関係グラフを生成するCLIツールです。
大規模化して複雑になったコンポーネント構造の把握、レガシーコードのリファクタリング、そしてアーキテクチャのドキュメント化を自動化・効率化します。

## ✨ 特徴 (Features)

* **再帰的解析**: `src/app` や `src` ディレクトリを深く探索し、すべての依存関係を洗い出します。
* **Mermaid 出力**: `.md` ファイルの生成に加え、コンソールに **[Mermaid Live Editor](https://mermaid.live/)** への直リンクを出力します。
* **スマートなパス解決**: TypeScriptのエイリアス（`@/`）や相対パス、indexファイルの解決を自動で行います。
* **ゼロコンフィグ**: インストールするだけで推奨設定ですぐに使えます（カスタマイズも可能）。
* **自動セットアップ**: インストール時に自動で `package.json` にスクリプトを追加し、すぐに実行可能な状態にします。

## 🚀 インストール (Installation)

開発用依存関係（devDependencies）としてインストールしてください。

```bash
npm install --save-dev @accord_33/react-dep-analyzer
````

**これだけで準備完了です！**
インストール後の自動スクリプトにより、以下の処理が行われます：

1.  設定ファイル（`analyzer.config.json`）の作成
2.  `package.json` への実行スクリプト（`"analyze": "analyze ."`）の追加

## 📖 使い方 (Usage)

### 基本的な使い方

自動追加されたスクリプトを実行するだけです。

```bash
npm run analyze
```

### CLIでの直接実行

`npx` を使用したり、特定のディレクトリを指定して実行することも可能です。

```bash
# カレントディレクトリを解析
npx @accord_33/react-dep-analyzer .

# 特定のディレクトリを指定して解析
npx @accord_33/react-dep-analyzer ./src/components
```

### 出力結果

コマンド実行後、以下の成果物が生成・表示されます：

1.  **`dependencies.md`**: Mermaid記法で記述されたグラフ定義ファイル。
2.  **コンソール出力**: **Mermaid Live Editor** のURLが表示されます。クリックするだけで、ブラウザ上で即座にグラフを確認・編集できます。

## ⚙️ 設定 (Configuration)

プロジェクトルートに生成される `analyzer.config.json` で、解析対象の拡張子を変更できます。

```json
{
  "extensions": [".tsx", ".ts", ".jsx", ".js"]
}
```

## 🤝 開発方針について

**本プロジェクトは個人開発として運用しています。**

大規模なNext.jsアプリケーションの可視化という課題を解決するために作成しました。アーキテクチャの一貫性を保つため、現在 **Pull Request（コードの提供）は受け付けておりません** が、フィードバックは非常に重視しています。

  * **バグを見つけた場合**: [Issue](https://github.com/Accord33/react-dep-analyzer/issues). にてご報告ください。
  * **機能要望がある場合**: Issueにてお気軽に提案してください。今後の開発の参考にさせていただきます。

## 👤 著者 (Author)

**Accord33**

  * 公立はこだて未来大学
  * Focus: Kubernetes, Cloud Native, AI Agents

## 📄 ライセンス

This project is licensed under the [MIT License](https://www.google.com/search?q=LICENSE).