# 小云天气 · Cloudie Weather Widget

一款软萌可爱的 Windows 桌面天气小组件，基于 **Tauri v2 (Rust + WebView2) + React + TypeScript** 构建。

## 核心特性

- **软萌小云宝（Cloudie）**：原创矢量 SVG 天气精灵，支持 8 种天气 × 昼夜皮肤（晴朗、晴夜、多云、阴天、雨天、雷雨、下雪、雾天），自动换装（小黄伞、小红围巾、星空睡帽、小熊口罩、闪电发夹等）并搭配粒子动效。
- **戳一戳互动**：点击小云宝触发 Q 弹果冻动画与随机暖心提示，内置「天气皮肤预览」随时体验全部可爱装扮。
- **精简 + 展开双形态**：平时小巧贴合桌面不挡壁纸；点击可平滑展开体感温度、湿度、风速、逐小时预报、未来 5 天预报及中文城市搜索。
- **Windows 桌面固定**：
  - 无边框透明窗口，不占任务栏与 `Alt + Tab`；
  - 默认贴合桌面层（按 `Win + D` 显示桌面不最小化）；
  - 拖动自由摆放并自动记住位置，支持锁定防误触；
  - 系统托盘右键菜单支持切换层级（贴合桌面 / 始终置顶 / 普通窗口）、透明度调节、快速归位、刷新与开机自启。
- **免 API Key 天气服务**：内置 Open-Meteo 实时天气、未来预报与中文城市搜索，首次打开自动 IP 定位城市。

## 运行与开发

```powershell
# 安装前端依赖
npm.cmd install

# 开发模式运行桌面小组件
npm.cmd run tauri dev

# 仅构建独立免安装 .exe（输出到 src-tauri/target/release/cute-weather-widget.exe）
npm.cmd run tauri -- build --no-bundle

# 打包安装包（MSI / NSIS）
npm.cmd run tauri build
```
