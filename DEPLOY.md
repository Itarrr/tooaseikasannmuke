# GitHub Pages へのデプロイ手順

## アップロードするファイル

`node_modules/` と `.next/` 以外のすべてのファイルをアップロードします。

## 手順

### 1. GitHubでリポジトリを作成

1. https://github.com/new を開く
2. 以下を設定:
   - Repository name: `toa-seika-app`（任意の名前でOK）
   - Visibility: **Private**（URLを知っている人だけアクセス可能）
   - ※「Add a README」などはチェックしない
3. 「Create repository」をクリック

### 2. ファイルをアップロード

**方法A: GitHub Desktop（推奨・簡単）**
1. GitHub Desktop をインストール: https://desktop.github.com/
2. 「Add an Existing Repository from your Hard Drive」
3. `toa-seika-app` フォルダを選択
4. 「Publish repository」→ GitHubにアップロード

**方法B: コマンドライン**
```bash
cd toa-seika-app
git config user.email "あなたのGitHubメール"
git config user.name "あなたの名前"
git remote add origin https://github.com/ユーザー名/toa-seika-app.git
git branch -M main
git push -u origin main
```

### 3. GitHub Pages を有効化

1. GitHubのリポジトリページを開く
2. 「Settings」タブ → 左メニュー「Pages」
3. Source: **GitHub Actions** を選択
4. 保存

### 4. デプロイ完了を確認

1. 「Actions」タブを開く
2. 「Deploy to GitHub Pages」ワークフローが緑になるまで待つ（約2〜3分）
3. 完了後、以下のURLでアクセス可能:

```
https://ユーザー名.github.io/toa-seika-app/
```

このURLを知っている人だけがアクセスできます。
検索エンジンには出てきません（privateリポジトリのため）。

---

## 更新する場合

ファイルを修正して再アップロード（または git push）すると、
自動的に最新版が公開されます。
