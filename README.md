# wareki-seireki-worker

和暦↔西暦を変換する LINE Bot です。Cloudflare Workers 上で動作します。

## 使い方

| 入力例 | 返答例 |
|--------|--------|
| `令和6` | `2024年` |
| `昭和64` | `1989年` |
| `1989` | `昭和64/平成1年` |
| `今` / `いま` / `now` | `2025 / 令和7年` |
| `ヘルプ` / `help` | （返答なし） |

対応元号：明治・大正・昭和・平成・令和（西暦 1900〜2099 年）

## セットアップ

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. LINE チャネルの作成

[LINE Developers Console](https://developers.line.biz/) で Messaging API チャネルを作成し、以下の値を控えておきます。

- **チャネルシークレット**（チャネル基本設定タブ）
- **チャネルアクセストークン（長期）**（Messaging API 設定タブ）

### 3. Cloudflare Workers へのデプロイ

`main` ブランチへ push すると GitHub 連携により自動でデプロイされます。

デプロイ先の URL（例：`https://wareki-seireki-worker.<subdomain>.workers.dev`）を控えておきます。

### 4. シークレットの登録

Cloudflare ダッシュボードの **Workers & Pages → wareki-seireki-worker → Settings → Variables and Secrets** を開き、以下を **Secret** タイプで登録します。

| 変数名 | 値 |
|--------|----|
| `LINE_CHANNEL_SECRET` | チャネルシークレット |
| `LINE_CHANNEL_TOKEN` | チャネルアクセストークン（長期） |

### 5. Webhook URL の設定

LINE Developers Console の **Messaging API 設定** タブで以下を設定します。

- **Webhook URL**：`https://wareki-seireki-worker.<subdomain>.workers.dev/callback`
- **Webhookの利用**：ON

「検証」ボタンで接続を確認してください。

## 開発

```bash
npm run dev       # ローカル開発サーバの起動
npm run typecheck # 型チェック
```
