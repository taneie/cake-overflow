# Cake Overflow

SCP-871 に着想を得た「放置するとタスクがケーキとして増殖する」ToDo アプリです。

公開 URL: https://cake-overflow.pages.dev

## 概要

Cake Overflow は、タスクをケーキとして画面に表示し、期限切れになったタスクだけが一定間隔で増殖していくタスク管理アプリです。

現在の実装では、タスクデータはブラウザの `localStorage` に保存されます。そのため、アプリ自体はどの端末からでも見られますが、タスク内容は端末間では同期されません。端末間同期を行う場合は、次の段階で Supabase / API 接続を有効化します。

## アプリ構成

```text
cake-overflow/
  apps/
    web/      Vue 3 + TypeScript + Vite のフロントエンド
    api/      Cloudflare Workers + Hono の API/BFF
  packages/
    shared/   DTO・Zod schema・共有型
```

## 技術環境

### Frontend

- Vue 3
- Vite
- TypeScript
- Vue Router
- Pinia
- VueUse
- Tailwind CSS
- Zod
- Vitest

### Backend / BFF

- Cloudflare Workers
- Hono
- Wrangler

### Shared

- TypeScript
- Zod
- npm workspaces

### Hosting

- Frontend: Cloudflare Pages
- API: Cloudflare Workers 想定
- DB/Auth: Supabase 想定

## 料金メモ

現在デプロイしているフロントエンドは Cloudflare Pages の静的サイトです。Cloudflare Pages の Free プランには、静的リクエスト無料・無制限、月 500 build、無制限サイトなどの枠があります。

参考:

- https://pages.cloudflare.com/
- https://developers.cloudflare.com/pages/platform/limits/

このプロジェクトの現在の公開状態では、Pages Functions、Workers API、Supabase、AI API は本番利用していません。将来それらを接続すると、各サービスの無料枠や利用量制限の対象になります。

## 操作概要

### ダッシュボード

- 登録済みタスクの一覧を確認できます。
- 期限切れ、冷蔵中、完了、優先度、増殖したケーキ数を確認できます。
- Task 画面・メモ画面へ移動できます。

### Task 画面

- 未完了タスクがケーキとして画面上に表示されます。
- 期限が切れるまではケーキは増えません。
- 期限切れから 1 分ごとに、対象タスクのケーキが増殖します。
- ケーキを押すと、そのタスクを完了できます。

### メモ画面

- 新しいタスクを作成できます。
- タスク名、メモ、期限、優先度を設定できます。
- 手動で期限切れタスクの増殖を実行できます。

## セットアップ

### 前提

- Node.js
- npm
- Cloudflare へデプロイする場合は Wrangler のログイン

この環境では以下のバージョンで動作確認しています。

```bash
node --version
# v24.14.1

npm --version
# 11.11.0
```

### 依存関係のインストール

```bash
npm install
```

## 開発用サーバー

### フロントエンドを起動

```bash
npm run dev:web
```

通常は Vite の URL が表示されます。

```text
http://localhost:5173
```

ポートが使用中の場合は、Vite が別ポートを表示します。

### API を起動

```bash
npm run dev:api
```

API は Wrangler のローカルサーバーで起動します。

```text
http://localhost:8787
```

確認用エンドポイント:

```bash
curl -i http://localhost:8787/health
```

## ビルド・テスト

### 全 workspace をビルド

```bash
npm run build
```

### Web のテスト

```bash
npm run test --workspace apps/web
```

### API のテスト

```bash
npm run test --workspace apps/api
```

### Shared のテスト

```bash
npm run test --workspace packages/shared
```

## デプロイ

### Cloudflare にログイン

```bash
./node_modules/.bin/wrangler login
```

### フロントエンドをビルド

```bash
npm run build
```

### Cloudflare Pages にデプロイ

```bash
./node_modules/.bin/wrangler pages deploy apps/web/dist --project-name cake-overflow --branch main --commit-dirty=true
```

本番 URL:

```text
https://cake-overflow.pages.dev
```

### API を Cloudflare Workers にデプロイ

```bash
npm --workspace apps/api run deploy
```

## SPA の直リンク対応

`apps/web/public/_redirects` に以下を置いています。

```text
/* /index.html 200
```

これにより、`/tasks` や `/dashboard` を直接開いた場合も Cloudflare Pages 上で Vue Router が処理できます。

## 現在の注意点

- タスクは `localStorage` 保存です。
- 端末間同期、ユーザー認証、DB 永続化は未接続です。
- API / Supabase / AI 連携は今後の拡張ポイントです。
- 本番公開中のフロントエンドは静的配信のみです。
