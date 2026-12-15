# 未読のまま、さよなら

参加者はHTTPSサイトのトップページを開き、展示用PCでは同じサイトの `/wall` を開きます。送信された意見は新着順にカード表示され、選択肢の集計も約2秒間隔で更新されます。自由記述をスキップした回答は選択肢の集計に加わります。

## VercelとSupabaseの設定

1. SupabaseのSQL Editorで [supabase/answers.sql](supabase/answers.sql) を実行します。既存の `answers` テーブルを使う場合は、`id` と `created_at` の既定値を確認してください。
2. Vercelの環境変数に `SUPABASE_URL`（Project URL）と `SUPABASE_SECRET_KEY`（Supabaseの `sb_secret_...` キー）を登録します。キーはサーバー側の環境変数に保存します。
3. このブランチをVercelにデプロイします。発行されたHTTPS URLの末尾に `/wall` を付けると展示画面が開きます。

ローカル開発では `vercel dev` を使えます。冒頭の動画は `public/movie.mp4` を参照します。旧モックアップで各ブラウザに保存された回答はSupabaseに移行されません。
