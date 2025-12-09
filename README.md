# Prisma Tutorial

このプロジェクトは、[Prisma 入門](https://zenn.dev/hayato94087/books/e9c2721ff22ac7)をベースにPrisma ORMを使用したTypeScriptプロジェクトのチュートリアルです。  
ユーザー管理、投稿、タグ機能を備えたブログシステムのバックエンドを構築しています。

## 技術スタック

- **ORM**: Prisma 7.1.0
- **言語**: TypeScript 5.9.3
- **データベース**: PostgreSQL (Supabase)
- **パッケージマネージャー**: pnpm
- **その他**:
  - argon2 (パスワードハッシュ化)
  - @prisma/adapter-pg (PostgreSQLアダプター)
  - vite-node (開発サーバー)

## データモデル

### User (ユーザー)
- `id`: 自動採番ID
- `email`: メールアドレス (ユニーク)
- `name`: 名前 (オプション)
- `password`: パスワード (argon2でハッシュ化)
- `role`: ロール (USER/ADMIN)
- リレーション: 複数の投稿、1つのプロフィール

### Profile (プロフィール)
- `id`: 自動採番ID
- `bio`: 自己紹介文
- `userId`: ユーザーID (ユニーク)
- リレーション: 1人のユーザー

### Post (投稿)
- `id`: 自動採番ID
- `title`: タイトル
- `createdAt`: 作成日時
- `updatedAt`: 更新日時
- `likes`: いいね数 (デフォルト: 0)
- `published`: 公開状態 (デフォルト: false)
- `authorId`: 投稿者ID
- リレーション: 1人の投稿者、複数のタグ

### Tag (タグ)
- `id`: 自動採番ID
- `name`: タグ名
- リレーション: 複数の投稿

### PostsTags (投稿とタグの中間テーブル)
- `postId`: 投稿ID
- `tagId`: タグID
- 複合主キー: [postId, tagId]

### Role (列挙型)
- `USER`: 一般ユーザー
- `ADMIN`: 管理者

## Supabaseについて

このプロジェクトでは、PostgreSQLデータベースとしてSupabaseを使用しています。Supabase CLIを使用することで、ローカル環境でPostgreSQLデータベースを簡単に起動・管理できます。

### Supabaseのローカル開発環境

Supabase CLIを使用すると、Dockerコンテナを使ってローカルでSupabaseの開発環境（PostgreSQL、Auth、Storage等）を実行できます。

**前提条件**: Dockerがインストールされている必要があります。

## セットアップ手順

### 1. リポジトリのクローン

```bash
git clone <repository-url>
cd prisma-tutorial
```

### 2. 依存関係のインストール

```bash
pnpm install
```

### 3. Supabaseの初期化（初回のみ）

```bash
npx supabase init
```

このコマンドは`supabase`ディレクトリを作成し、設定ファイル（`config.toml`）を生成します。

### 4. Supabaseローカル環境の起動

```bash
npx supabase start
```

このコマンドは、Dockerコンテナを使ってローカルでSupabaseの開発環境を起動します。起動すると、以下のような情報が表示されます：
- API URL
- DB URL（PostgreSQL接続文字列）
- Studio URL（Supabase管理画面）
- Anon key、Service role key など

**注意**: 初回起動時は、Dockerイメージのダウンロードに時間がかかる場合があります。

### 5. 環境変数の設定

`.env.example`をコピーして`.env`ファイルを作成します。

```bash
cp .env.example .env
```

`.env`ファイルにSupabaseのデータベース接続情報を設定します。

ローカル開発の場合、`npx supabase start`で表示されたDB URLを使用します：

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:54322/postgres"
DIRECT_URL="postgresql://postgres:postgres@localhost:54322/postgres"
```

本番環境（Supabase Cloud）を使用する場合は、SupabaseダッシュボードからConnection Stringを取得して設定します。

### 6. データベースのマイグレーション

```bash
npx prisma migrate dev
```

### 7. シードデータの投入

```bash
npx prisma db seed
```

**注意**: 現在、`prisma/seed.ts`の78行目以降にエラーがあります。投稿作成時の`tags`フィールドを`postsTags`に修正する必要があります。

## 利用可能なスクリプト

```bash
# 開発サーバーの起動
pnpm run dev

# 型チェック
pnpm run typecheck

# Prismaスキーマのフォーマット
pnpm run format:fix

# Prismaスキーマのバリデーション
pnpm run lint

# テーブル名/フィールド名をスネークケースに変換
pnpm run format:case
```

## Supabaseコマンド

```bash
# Supabaseの初期化（初回のみ）
npx supabase init

# Supabaseローカル環境の起動
npx supabase start

# Supabaseローカル環境の停止
npx supabase stop

# Supabaseローカル環境の状態確認
npx supabase status

# Supabaseローカル環境のリセット（全データ削除）
npx supabase db reset

# Supabaseのログ確認
npx supabase logs
```

## Prismaコマンド

```bash
# Prisma Studioの起動 (データベースGUI)
npx prisma studio

# マイグレーションファイルの作成と適用
npx prisma migrate dev --name <migration-name>

# シードデータの再投入
npx prisma db seed

# Prisma Clientの再生成
npx prisma generate

# スキーマのバリデーション
npx prisma validate

# データベースのリセット (全データ削除 + マイグレーション + シード)
npx prisma migrate reset
```

## プロジェクト構造

```
prisma-tutorial/
├── prisma/
│   ├── schema.prisma      # Prismaスキーマ定義
│   ├── seed.ts            # シードデータ
│   └── migrations/        # マイグレーションファイル
├── generated/
│   └── prisma/            # 生成されたPrisma Client
├── supabase/
│   └── config.toml        # Supabase設定
├── index.ts               # メインエントリーポイント
├── prisma.config.ts       # Prisma設定
├── package.json           # プロジェクト設定
├── tsconfig.json          # TypeScript設定
└── .env                   # 環境変数 (git管理外)
```

### データベースの命名規則

このプロジェクトでは、以下の命名規則を採用しています:

- **テーブル名**: スネークケース + 複数形 (`users`, `posts`, `posts_tags`)
- **カラム名**: スネークケース (`user_id`, `created_at`)
- **Prismaモデル名**: パスカルケース (`User`, `Post`)
- **Prismaフィールド名**: キャメルケース (`userId`, `createdAt`)

`prisma-case-format`パッケージを使用して自動変換が可能です。

## ライセンス

このプロジェクトはチュートリアル目的で作成されています。
