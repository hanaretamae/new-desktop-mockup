# new-desktop-mockup

[English](README.md) | **日本語**

未来のデスクトップの使い心地を試すための、ブラウザで動くインタラクティブなモックアップです。

**▶ 公開デモ: https://hanaretamae.github.io/new-desktop-mockup/**

## どんなものか

ウィンドウは [niri](https://github.com/YaLTeR/niri) のように横に並んでタイル表示されます。列はスクロールでき、ウィンドウを縦に積み重ねたり、ドラッグで並べ替えたり、どの境界線からでもサイズを変えたりできます。最小化したウィンドウやクリップボードの断片は、macOS のステージマネージャを参考にした、画面左右の傾いたシェルフに並びます。透明なステータスバー、Dynamic Island 風のピル、コントロールセンター、ピル型のランチャーも備えています。

見た目はリキッドガラスの素材に、ライト・ダーク・「システムのみダーク」の3つのテーマを組み合わせています。壁紙は立体のガラスフラワーとプリズムの光を描く Aurora です。表示は英語と日本語に対応しています。内蔵の**ヘルプ**アプリ(ランチャーから開けます)で、すべての機能とキーボードショートカットを確認できます。

すべてデモデータを使ってブラウザ内で再現しています。実際のウィンドウやファイル、クリップボードには触れず、外部へ送信されるデータもありません。レイアウトはブラウザのローカルストレージに保存されます。

## ローカルで動かす

Node.js 24 以上が必要です(または `nix develop` で Nix の開発シェルに入ります)。インストールが必要な依存パッケージはありません。

```sh
npm start      # http://127.0.0.1:4173 で配信
npm test       # 単体テストを実行
npm run check  # JavaScript の構文チェック
```

## ドキュメント

ドキュメント本体は英語版が正です。

- [要件](docs/REQUIREMENTS.md): モックアップが満たすべきことと受け入れ基準。
- [仕様](docs/SPEC.md): UI 構成、状態モデル、操作、保存の仕様。
- [デザイン](docs/design/README.md): システムのデザイン一覧、共通の決まり、追加のしかた（英語）。既定の Aurora は[見た目](docs/design/aurora/LOOK.md)、[影](docs/design/aurora/SHADOWS.md)、[アイコン](docs/design/aurora/ICONS.md)、[音](docs/design/aurora/SOUNDS.md)に分かれています。
- [デザインの参考資料](docs/design/REFERENCES.md): デザインの参考にしている講演、ガイドライン、システム（英語）。
- [ADR 0001: 静的 Web モックアップ](docs/adr/0001-static-web-mockup.md): 依存のない静的サイトにした理由。
- [AGENTS.md](AGENTS.md) と [AI 開発ポリシー](docs/AI_DEVELOPMENT.md): AI コーディングエージェント向けの指示。
