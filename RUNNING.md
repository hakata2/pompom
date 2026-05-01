# ぽんぽん 実行メモ

このメモは、家族向けWebアプリ「ぽんぽん」の起動・停止・アクセス方法をまとめたものです。

## 起動方法

PowerShellでこのフォルダに移動します。

```powershell
cd C:\Users\takah\Documents\Codex\2026-05-01\codex-chatgpt
```

サーバーを起動します。

```powershell
node server.js
```

画面に次のような表示が出れば起動できています。

```text
Ponpon menu is running on port 4173
```

## 停止方法

`node server.js` を実行しているPowerShell画面で、次を押します。

```text
Ctrl + C
```

バックグラウンドで起動していて画面が見つからない場合は、PowerShellで次を実行します。

```powershell
Get-Process node | Stop-Process
```

注意: 他のNode.jsアプリも動かしている場合、このコマンドで一緒に止まることがあります。

事前に確認したい場合はこちらです。

```powershell
Get-Process node
```

## PCから開く方法

同じPCのブラウザで次のURLを開きます。

```text
http://127.0.0.1:4173
```

## iPhoneから開く方法

PCとiPhoneを同じWi-Fiに接続します。

iPhoneのSafariで次のURLを開きます。

```text
http://192.168.1.9:4173
```

もし開けない場合は、PCのIPアドレスが変わっている可能性があります。

PowerShellで次を実行し、`Wi-Fi` の `IPv4 Address` を確認します。

```powershell
ipconfig
```

たとえば `IPv4 Address` が `192.168.1.20` の場合、iPhoneでは次のように開きます。

```text
http://192.168.1.20:4173
```

## ホーム画面に追加する方法

iPhoneのSafariでアプリを開いた状態で、共有ボタンを押します。

その後、`ホーム画面に追加` を選びます。

ホーム画面に追加すると、次回からアイコンをタップしてアプリのように起動できます。

## 音が鳴らない場合

iPhone Safariでは、ページを開いただけでは音を鳴らせません。

最初に画面右上の `おとをオン` をタップしてください。

その後、メニューをタップすると音が鳴ります。
