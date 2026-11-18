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

### トップページ

- `/` にアプリ紹介と3ステップの使い方を表示します。
- 「Get Start」で `/tasks` に移動します。
- 字幕付きの操作動画で作成・増殖・完了の流れを確認できます。1分の待ち時間は早送りしています。
- 動画は手動再生で、再生前には動画本体を読み込みません。
- トップページのケーキはお試し用です。押すとクラムとともに消え、「ひとくち」スコアが増えます。実際のタスクや保存データは変わりません。
- 「＋」でおかわり、「一時停止」で浮遊・自動追加・パレード帯を停止できます。お試しケーキは最大8個です。
- お試しエリアが画面外になったときや非表示タブでは自動追加を止めます。OSの「動きを減らす」設定にも対応しています。

### ダッシュボード

- 登録済みタスクの一覧を確認できます。
- 期限切れ、冷蔵中、完了、優先度、増殖したケーキ数を確認できます。
- Task 画面・メモ画面へ移動できます。

### Task 画面

- 未完了タスクがケーキとして画面上に表示されます。
- 期限が切れるまではケーキは増えません。
- 期限切れから 1 分ごとに、対象タスクのケーキが増殖します。
- ケーキを押すと、そのタスクを完了できます。
- 完了したケーキは、食べかけになってクラムとともに消えるアニメーションで片づきます。保存は演出の完了を待たずに実行します。
- OSで「視差効果を減らす」などの設定を有効にしている場合、消失アニメーションを省略します。
- 再読み込みやタブの再表示時には、閉じていた間の期限超過分も反映されます。
- 増殖したケーキも同じタスクとして管理し、完了するとまとめて片づきます。

### 保存と経過時間の扱い

- タスク名・メモ・期限・優先度・状態・ケーキのプロフィール・個数・最終増殖時刻・次回増殖時刻をlocalStorageに保存します。
- 期限と作成時刻の遅い方から1分後に初回増殖し、その後は1分ごとに倍になります。たとえば期限超過から3分なら8個です。期限前・完了済み・保管済みのタスクは増えません。
- 保存した次回増殖時刻から未反映の時間だけを計算するため、再読み込みを繰り返しても同じ時間分は増えません。
- 別タブの保存データも操作前に読み直します。保存データが壊れている場合はエラーを表示し、上書きしません。
- 保存キーは `cake-overflow.tasks.v8` です。以前の `cake-overflow.tasks.v7` を自動移行し、元データはバックアップとして残します。
- 放置時間に比例したループや大量の子タスク生成は行わず、タスクごとのケーキ個数を計算します。描画は全体で最大120個、個数はJavaScriptで整数精度を保てる `9,007,199,254,740,991` 個を上限とします。
- ケーキの配置・色はタスクIDから決めるため、再読み込みしても同じケーキは同じ見た目・位置に戻ります。
- ブラウザデータの削除やプライベートモードの終了ではデータが失われる場合があります。端末間同期やサーバーへの保存は行いません。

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

### ブラウザテスト・操作動画の再生成

```bash
# 初回のみ、テスト用ブラウザをインストール
npx playwright install chromium

# スマホ・タブレット・PCで導線と動画再生をテスト
npm --workspace apps/web run test:e2e

# 別ターミナルでWebを5175番ポートで起動してから操作動画を録画
npm --workspace apps/web run dev -- --host 127.0.0.1 --port 5175
npm --workspace apps/web run record:demo
```

操作動画・字幕・画像は `apps/web/public/media/` に保存されます。録画は専用ブラウザのデモデータで行い、普段のタスクには影響しません。別ポートの場合は `DEMO_BASE_URL`、既存のテスト用Chromiumを使う場合は `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` を指定できます。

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

## アフィリエイト広告バナー

ダッシュボード・メモ・Task 画面の下部に共通の広告枠を表示します。素材が未設定の場合は「広告掲載スペース」が表示されます。

`apps/web/.env.example` を参考に `apps/web/.env.local` を作成し、次の項目を設定してください。

| 変数 | 内容 |
| --- | --- |
| `VITE_AFFILIATE_BANNER_URL` | アフィリエイトのリンク先（HTTPS） |
| `VITE_AFFILIATE_BANNER_IMAGE` | バナー画像の HTTPS URL、または `/ads/banner.png` などの公開パス |
| `VITE_AFFILIATE_BANNER_ALT` | 広告の商品名・サービス名など、画像の代替テキスト |

ローカル画像は `apps/web/public/ads/` などに配置します。画像は縦横比を保って広告枠内に収まり、スマホ・タブレットにも対応します。リンクは新しいタブで開き、広告には「広告・PR」を明示します。

設定後は開発サーバーを再起動してください。本番は設定を含めてビルドし、再デプロイすると反映されます。Cloudflare のビルド環境を使う場合は、その環境変数に同じ値を設定してください。`VITE_` の設定値は公開されるため、秘密鍵や API シークレットは設定しないでください。

リンク・画像・代替テキストが未設定または不正な場合や、画像を読み込めない場合は空の掲載枠に戻ります。広告の自動更新や配信スクリプトはありません。実際のアフィリエイトリンクと画像を設定すると掲載を開始できます。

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
