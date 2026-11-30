# 鸡 · 元素牌局｜网页与 GitHub 项目

此项目根目录已经整理好星空主页、游戏页面和联机服务器：

- `index.html`：网站入口。点击星空会划过流星，然后显示“开始游戏”。
- `game/`：游戏页面、脚本和卡牌/角色资源。
- `server.js`：提供网页资源与 WebSocket 联机。
- `package.json`：Node.js 启动入口和最低运行版本。

## 本地运行

需要 Node.js 16.20.2 或更新版本。在项目根目录运行：

```bash
npm start
```

然后打开 `http://localhost:8787`。Windows 也可以双击 `start.bat`。

## 嵌入个人网页

把项目部署到支持 Node.js 和 WebSocket 的主机后，在个人网页插入下面代码，并将地址换成你的游戏服务器：

```html
<iframe
  src="https://你的游戏域名/game/"
  title="鸡 · 元素牌局"
  style="display:block;width:100%;aspect-ratio:16/9;border:0"
  allow="fullscreen"
  loading="lazy">
</iframe>
```

GitHub 仓库可以保存和管理这份项目代码；GitHub Pages 等静态空间不能运行这里的 Node.js/WebSocket 服务。联机版需要继续部署在 Node.js 主机，并用 HTTPS/WSS 对外提供服务。

## 部署到 Node.js 主机

把项目根目录上传到主机，Node 面板的启动文件设为 `server.js`，或启动命令设为 `npm start`。不要把 `start.bat` 设为 Node 启动文件；它只用于 Windows。

服务器子路径部署示例（如 `/chicken/`）：

```bash
BASE_PATH=/chicken PORT=8787 node server.js
```

反向代理需把该子路径和 WebSocket 请求一起转发到 Node.js 服务。每位玩家应访问同一个游戏服务器地址。
