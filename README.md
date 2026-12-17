# 未読のまま、さよなら

Vercel向けの `develop` ブランチです。参加者はHTTPSサイトのトップページを開き、展示用PCでは同じサイトの `/wall` を開きます。送信した意見と選択肢はSupabaseに保存され、展示画面は約2秒間隔で更新されます。自由記述をスキップした場合も選択肢の集計に加わります。

## 初期設定

1. SupabaseプロジェクトのSQL Editorで [supabase/schema.sql](supabase/schema.sql) を実行します。この展示用の `exhibit_answers` テーブルと読み取り関数を作成します。
2. VercelにGitHubリポジトリをインポートします。Root Directoryはリポジトリ直下、Framework Presetは **Other** を選びます。Build CommandとOutput Directoryは `vercel.json` が設定します。
3. Vercelの **Settings → Environment Variables** で次の値を登録します。今回の `develop` をPreviewとして使う場合は **Preview** に、Production Branchを `develop` にする場合は **Production** に設定します。

| 環境変数 | 設定する値 |
| -------- | -------- |
| `SUPABASE_URL` | SupabaseのProject URL |
| `SUPABASE_SECRET_KEY` | Supabaseの `sb_secret_…` キー。Vercelのサーバー側の環境変数に保存します。 |

4. `develop` をデプロイし、発行されたHTTPS URLで参加者画面と `/wall` を開きます。環境変数を追加・変更した場合は再デプロイします。

参加者と展示用PCには、同じデプロイ先のURLを使います。展示画面では、同じデプロイ先を開ける人が送信済みの意見を閲覧できます。

## ローカルで確認する

`.env.example` を参考に `.env.local` を作成して値を設定し、`npx vercel dev` を起動します。参加者画面と展示画面を別ブラウザまたは別端末で開き、回答が反映されることを確認します。

台詞と動画ファイル名は `public/script.json` で編集できます。モックアップでブラウザに保存された回答は、展示用のデータベースに移行されません。

## テスト回答の削除

1. 既存のSupabaseでも、SQL Editorで更新後の `supabase/schema.sql` 全体を一度実行します。設定時に回答は削除されません。
2. Vercelの対象環境に `RESET_PASSWORD` を設定し、更新版をデプロイします。パスワードマネージャーで16文字以上のランダムな値を生成してください。Supabaseのキーは使わないでください。
3. 展示サイトの `/reset` を開き、テスト回答だけを選択します。すべてがテスト回答なら「全選択」も使えます。管理用パスワードを入力し、件数を確認して削除します。

一覧は開いた時点の回答です。投票のみの回答も含みます。削除した回答は復元できません。同じSupabaseを使うすべての展示画面の集計に反映されます。

### Macで台本だけをプレビューする

Finderで `index.html` をダブルクリックすると体験が開きます。ブラウザがローカルのJSON取得を制限しているときは、自動生成した `public/script.local.js` を読み込みます。台本の編集先は `public/script.json` です。

`preview.command` をダブルクリックすると、Python 3でローカルサーバーが起動し、ブラウザで体験が開きます。`public/script.json` を編集したらページを再読み込みしてください。終了はターミナルで Control + C です。

起動時と台本の読み込み時にダブルクリック用のコピーも更新されます。コピーだけ更新する場合は `./preview.command --sync` を実行します。どちらのプレビューでも回答は送信されません。
