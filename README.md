# ぽちゃん!おさかなすくい

3歳児向けのタッチで遊ぶ簡単ゲーム。

## 起動

```bash
cd src
python3 -m http.server 8080
```

同一LAN内のスマホで `http://{PC_IP}:8080` を開く。
Service Worker の動作確認はHTTPS or localhost必須。

## デプロイ

`src/` と `public/` の中身を統合して静的ホスティングに置くだけ。
(Cloudflare Pages / Netlify / Vercel / GitHub Pages)

## ドキュメント

仕様は `docs/` 以下に分割。Claude Code で作業する場合は `CLAUDE.md` を参照。
