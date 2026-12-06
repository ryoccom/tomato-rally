# トマティーナ・ラッシュ

公開の入口は `index.html` です。リポジトリのルートを静的サイトとして公開できます。ビルドや依存パッケージのインストールは不要です。`tomato-rally.html` からも同じ本編を開けます。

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

| 確認用ページ | 起動モード |
| --- | --- |
| `tomatina-stage05-start.html` | 通常ルートの5面から開始 |
| `tomatina-hard-start.html` | HARD MODEから開始 |
| `tomato-stage5.html` | ボス練習。タイトルのボタンで行きと帰りを選択 |
| `tomatina-boss05-home.html`、`tomatina-fifth-boss.html` | ボス練習の既存リンク |
| `tomatina-credits.html` | エンドクレジット |
| `tomatina-share-preview.html` | 共有用カード3種の確認 |
