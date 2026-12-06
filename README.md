# トマティーナ・ラッシュ

公開の入口は `index.html` です。リポジトリのルートを静的サイトとして公開できます。ビルドや依存パッケージのインストールは不要です。デプロイナウではフレームワークに「静的サイト」を選びます。

## ローカルで遊ぶ

リポジトリのルートで次のコマンドを実行し、ブラウザで `http://localhost:8000/` を開きます。音声の読み込みと写真の書き出しも確認できるよう、HTTP経由で開いてください。

```sh
python3 -m http.server 8000
```

## ファイル構成

- `game.js` に全ページ共通のゲーム処理があります。
- `style.css` に全ページ共通の見た目があります。
- `assets/` に画像・音声・フォントがあります。
- 各HTMLの `body[data-entry]` が起動モードを指定します。
- 確認用ページは `.preview/` にあります。デプロイナウの静的サイトではドットで始まるパスは配信されません。確認用ページの進行状況とスコアは、本編と別に保存されます。

| 確認用ページ | 起動モード |
| --- | --- |
| `.preview/tomatina-stage05-start.html` | 通常ルートの5面から開始 |
| `.preview/tomatina-hard-start.html` | HARD MODEから開始 |
| `.preview/tomato-stage5.html` | ボス練習。タイトルのボタンで行きと帰りを選択 |
| `.preview/tomatina-boss05-home.html`、`.preview/tomatina-fifth-boss.html` | ボス練習の既存リンク |
| `.preview/tomatina-credits.html` | エンドクレジット |
| `.preview/tomatina-share-preview.html` | 共有用カード3種の確認 |

旧本編はローカルの `.preview/tomato-rally.html` からも開けます。
