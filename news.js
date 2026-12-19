// 新しいお知らせは先頭に追加。IDは重複させない。
const NEWS=[{"id": "v0120-release", "date": "2026-12-20", "category": "アップデート", "title": "Ver.0.12.0 α", "body": "■ 理論の問題集をリニューアル\n・理論の問題を229問に刷新\n・全9分野の公式・重要知識に対応\n\n■ 電力・機械の問題集を改善\n・電力：261問\n・機械：278問\n・全3科目、合計768問を収録\n\n■ お知らせ機能を追加\n・勉強ホームの科目変更ボタン横から確認できます。\n\n■ 今後のアップデート予定\n・機械の育成キャラクター追加\n・法規の問題集追加\n・法規の育成キャラクター追加"}];
const NEWS_KEY='denken4423-news-read-v1';
function newsRead(){try{const r=JSON.parse(localStorage.getItem(NEWS_KEY));return Array.isArray(r)?r:[]}catch{return []}}
function unreadNews(){const r=newsRead();return NEWS.filter(n=>!r.includes(n.id))}
function markNews(ids){try{localStorage.setItem(NEWS_KEY,JSON.stringify([...new Set([...newsRead(),...ids])]))}catch{notice='お知らせの既読状態を保存できませんでした。'}}
