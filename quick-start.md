# 快速开始

按顺序完成：**连接设备 → 打开配置面板 → 配置映射 → 开始使用**。

## 你需要准备

- **RP2350 定制开发板** + 键鼠（可传数据的 USB 线）
- **安卓手机** — 安装 [vPointer App](https://cdn.rd5isto.top/vpoint/latest.apk)
- **苹果手机 / 平板** — 无需安装 App
- **Windows 电脑（可选）** — 安装 [PHBox Link](https://cdn.rd5isto.top/phboxlink/latest.exe)（需 [.NET 8 运行时](https://dotnet.microsoft.com/zh-cn/download/dotnet/8.0)，或下载[完整版](https://cdn.rd5isto.top/phboxlink/latest-full.exe)）

## 第一步：连接设备

<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:16px; margin:16px 0;">
  <figure style="margin:0; text-align:center;">
    <div class="board-shot">
      <img loading="lazy" src="/raw-board.png" alt="裸板接口与按键：连接键鼠、连接手机、串口插口、RST / BOOT 按键">
      <svg class="board-leaders" viewBox="0 0 1515 1458" aria-hidden="true">
        <g class="board-leaders-halo">
          <line x1="900" y1="240" x2="1170" y2="400"></line>
          <line x1="1035" y1="320" x2="1280" y2="150"></line>
          <line x1="300" y1="915" x2="210" y2="1160"></line>
          <line x1="590" y1="1125" x2="380" y2="1340"></line>
          <line x1="310" y1="140" x2="568" y2="330"></line>
          <line x1="200" y1="310" x2="462" y2="433"></line>
        </g>
        <g class="board-leaders-lines">
          <line x1="900" y1="240" x2="1170" y2="400"></line>
          <line x1="1035" y1="320" x2="1280" y2="150"></line>
          <line x1="300" y1="915" x2="210" y2="1160"></line>
          <line x1="590" y1="1125" x2="380" y2="1340"></line>
          <line x1="310" y1="140" x2="568" y2="330"></line>
          <line x1="200" y1="310" x2="462" y2="433"></line>
        </g>
        <circle cx="900" cy="240" r="18"></circle>
        <circle cx="1170" cy="400" r="18"></circle>
        <circle cx="300" cy="915" r="18"></circle>
        <circle cx="590" cy="1125" r="18"></circle>
        <circle cx="568" cy="330" r="18"></circle>
        <circle cx="462" cy="433" r="18"></circle>
      </svg>
      <span class="board-label" style="left:84.5%; top:10.3%;">连接键鼠</span>
      <span class="board-label" style="left:13.9%; top:79.6%;">连接手机</span>
      <span class="board-label" style="left:25.1%; top:91.9%;">串口插口</span>
      <span class="board-label" style="left:20.5%; top:9.6%;">RST</span>
      <span class="board-label" style="left:13.2%; top:21.3%;">BOOT</span>
    </div>
    <figcaption style="margin-top:6px; font-size:12px; color:var(--vp-c-text-3);">不带壳</figcaption>
  </figure>
  <figure style="margin:0; text-align:center;">
    <div class="board-shot">
      <img loading="lazy" src="/shell-board.png" alt="带壳整机：连接键鼠、连接手机、串口插口、RST / BOOT 按键">
      <svg class="board-leaders" viewBox="0 0 1549 1500" aria-hidden="true">
        <g class="board-leaders-halo">
          <line x1="954" y1="121" x2="1225" y2="344"></line>
          <line x1="1090" y1="232" x2="1280" y2="150"></line>
          <line x1="145" y1="903" x2="220" y2="1260"></line>
          <line x1="499" y1="1257" x2="400" y2="1410"></line>
          <line x1="220" y1="100" x2="623" y2="347"></line>
          <line x1="170" y1="250" x2="530" y2="432"></line>
        </g>
        <g class="board-leaders-lines">
          <line x1="954" y1="121" x2="1225" y2="344"></line>
          <line x1="1090" y1="232" x2="1280" y2="150"></line>
          <line x1="145" y1="903" x2="220" y2="1260"></line>
          <line x1="499" y1="1257" x2="400" y2="1410"></line>
          <line x1="220" y1="100" x2="623" y2="347"></line>
          <line x1="170" y1="250" x2="530" y2="432"></line>
        </g>
        <circle cx="954" cy="121" r="18"></circle>
        <circle cx="1225" cy="344" r="18"></circle>
        <circle cx="145" cy="903" r="18"></circle>
        <circle cx="499" cy="1257" r="18"></circle>
        <circle cx="623" cy="347" r="18"></circle>
        <circle cx="530" cy="432" r="18"></circle>
      </svg>
      <span class="board-label" style="left:82.6%; top:10%;">连接键鼠</span>
      <span class="board-label" style="left:14.2%; top:84%;">连接手机</span>
      <span class="board-label" style="left:25.8%; top:94%;">串口插口</span>
      <span class="board-label" style="left:14.2%; top:6.7%;">RST</span>
      <span class="board-label" style="left:11%; top:16.7%;">BOOT</span>
    </div>
    <figcaption style="margin-top:6px; font-size:12px; color:var(--vp-c-text-3);">带壳</figcaption>
  </figure>
</div>

<ul class="board-notes">
  <li><strong>连接键鼠</strong>：键盘、鼠标、手柄</li>
  <li><strong>连接手机</strong>：手机 / 平板（供触屏映射、配置面板）</li>
  <li><strong>串口插口</strong>：电脑（可选，使用上位机）</li>
  <li><strong>RST</strong>：重启</li>
  <li><strong>BOOT</strong>：刷机</li>
</ul>

**连线方式**

1. 键鼠 / 手柄 → USB-A 口
2. 手机 / 平板 → 「手机插口」
3. 电脑（可选）→ 「串口插口」

## 第二步：打开配置面板

- **安卓** — 打开 vPointer App →「**配置页**」分页，面板直接在 App 里显示。点右上角 ⋮ 可「用浏览器打开」或查看地址；同一 Wi-Fi 下的电脑、平板也能打开。
- **苹果（iPhone / iPad）** — Safari 直接打开 `http://192.168.73.1/`，不影响 Wi-Fi 上网。
- **Windows 电脑** — 浏览器直接打开 `http://192.168.73.1/`（或用 PHBox Link 的「控制后台」）。

面板默认进入**极简模式**：一页按顺序完成 ① 上传截图 → ② 屏幕（尺寸/旋转）→ ③ 映射切换键 → ④ 灵敏度 → ⑤ 已连接设备 → ⑥ 光标与目标平台，点「保存」即可。

需要编辑按键映射或使用更多功能时，点面板最下方的「**极简 | 高级**」切到**高级模式**（设备 / 映射 / FN层 / 屏幕 / 轮盘）。

## 第三步：设置 vPointer（安卓）

[下载 vPointer App](https://cdn.rd5isto.top/vpoint/latest.apk)（Android 8.0 及以上）。

1. **首次打开**：授予悬浮窗权限；按提示关闭电池优化 / 允许后台运行，保持 vPointer 在后台运行。
2. **虚拟光标**：进入「**光标**」页点「**启动服务**」，移动鼠标时屏幕上就会出现虚拟光标。
3. **触摸转发（可选）**：想在开启映射时也能手搓，进入「**触摸**」页先完成授权，再点「**开启**」：
   - **无线调试**（Android 11 及以上，推荐）：系统设置 → 开发者选项 → **无线调试** → 点「使用配对码配对设备」→ 回到 vPointer 点「**开始配对**」，输入 6 位配对码；
   - 或安装并启动 **Shizuku**，在 vPointer 里完成授权。
4. 「轮盘」「视觉」「日志」分页的其他功能可按需使用，详见 [vPointer App 使用指南](/api/vpointer)。

## 第四步：平台设置

### 苹果（iPhone / iPad）

1. **设置 → 辅助功能 → 缩放**：打开；出现放大镜时三指点击恢复。
2. **iOS：设置 → 辅助功能 → 触控 → 辅助触控**：打开；连接 Pico 后，在「辅助触控 → 指针设备 → 设备」中选择它。
3. **iPadOS：设置 → 多任务与手势**：选择「全屏幕 App」，关闭「四指与五指 App 切换」和「高效手势」。
4. **方向不对时**：在面板「PICO 配置 → 屏幕旋转方向」（或「参数配置 → 旋转」）选择 0° / 90° / 180° / 270°；鼠标方向不对时调「鼠标旋转方向」。

**iPadOS**

<div style="display:flex; flex-wrap:wrap; gap:16px; justify-content:center; margin:16px 0;">
  <figure style="flex:0 1 560px; margin:0; text-align:center;">
    <img loading="lazy" src="/ios/ipados-zoom.jpg" alt="iPadOS：设置 → 辅助功能 → 缩放，打开缩放" style="width:100%; border-radius:8px; border:1px solid var(--vp-c-divider);">
    <figcaption style="margin-top:6px; font-size:12px; color:var(--vp-c-text-3);">设置 → 辅助功能 → 缩放：打开</figcaption>
  </figure>
  <figure style="flex:0 1 560px; margin:0; text-align:center;">
    <img loading="lazy" src="/ios/ipados-gestures.jpg" alt="iPadOS：设置 → 多任务与手势，选择全屏幕 App，关闭四指与五指 App 切换和高效手势" style="width:100%; border-radius:8px; border:1px solid var(--vp-c-divider);">
    <figcaption style="margin-top:6px; font-size:12px; color:var(--vp-c-text-3);">设置 → 多任务与手势：选择「全屏幕 App」，关闭「四指与五指 App 切换」和「高效手势」</figcaption>
  </figure>
</div>

**iOS**

<div style="display:flex; flex-wrap:wrap; gap:16px; justify-content:center; margin:16px 0;">
  <figure style="flex:0 1 240px; margin:0; text-align:center;">
    <img loading="lazy" src="/ios/ios-zoom.png" alt="iOS：设置 → 辅助功能 → 缩放，打开缩放" style="width:100%; border-radius:8px; border:1px solid var(--vp-c-divider);">
    <figcaption style="margin-top:6px; font-size:12px; color:var(--vp-c-text-3);">设置 → 辅助功能 → 缩放：打开</figcaption>
  </figure>
  <figure style="flex:0 1 240px; margin:0; text-align:center;">
    <img loading="lazy" src="/ios/ios-assistive-touch.png" alt="iOS：设置 → 辅助功能 → 触控 → 辅助触控，打开辅助触控" style="width:100%; border-radius:8px; border:1px solid var(--vp-c-divider);">
    <figcaption style="margin-top:6px; font-size:12px; color:var(--vp-c-text-3);">设置 → 辅助功能 → 触控 → 辅助触控：打开</figcaption>
  </figure>
</div>

### 安卓

方向保持自动即可（vPointer 会自动同步手机方向）；仍不对时在面板「PICO 配置 → 屏幕旋转方向」手动调整。

## 第五步：配置映射

> 极简模式下先切到「高级」模式。

1. **上传游戏截图** — 作为背景，用来校准屏幕位置。
2. **点位置绑定按键** — 点击屏幕上要点的位置，再按一下键盘（或点选鼠标 / 手柄）按键即可完成映射。
3. **微调** — 触摸点可拖动位置；选中后滚动滚轮可调作用半径。
4. **保存** — 点击底部「**保存**」写入并生效。

> 按「左 Alt + 数字行 1~9」可快速切换 9 个配置槽位（修饰键可在「参数配置」修改）。

详细说明见：[映射配置说明](/api/mapper-config)

## 第六步：开始使用

1. 移动鼠标 → 手机上出现虚拟光标（安卓）或系统鼠标 / 触控板（苹果）。
2. 按 **`` ` `` 键（ESC 下方）或鼠标中键** 开启映射（再按一次关闭）。
3. 开启后：
   - **WASD** → 控制轮盘；
   - **鼠标移动** → 控制视角；
   - **配置的按键** → 在屏幕对应位置触发触摸；
   - 开了触摸转发时，手搓也能照常使用。
4. 想核对触点位置，点顶栏「**触控预览**」。

> ⚠️ 映射没开时，按键不会触发映射。开关按键可在「映射 → 映射切换按键」修改。

## 第七步：电脑上位机（可选）

用 Windows 电脑配合时，安装 [PHBox Link](https://cdn.rd5isto.top/phboxlink/latest.exe)（数据线接「串口插口」即可自动连接）：

- **控制后台** — 在电脑浏览器打开配置面板；
- **虚拟串口** — 让 MAKCU / Ferrum 等原有软件继续使用；
- **光标与映射** — 在电脑屏幕上显示光标，可自定义样式与背景；
- **键鼠转发** — 用电脑的键盘、鼠标、手柄控制开发板（默认 `Ctrl + Alt + Q` 开始 / 释放）。

详细说明见 [PHBox Link 使用指南](/api/phboxlink)。

## 常见问题

| 问题 | 解决 |
|------|------|
| 设备未识别 | 换一根可传数据的 USB 线 |
| 安卓打不开配置面板 | 用 vPointer 的「配置页」分页打开；确认 vPointer 在后台运行 |
| 苹果打不开配置面板 | 确认已连接，用 Safari 打开 `http://192.168.73.1/` |
| 键鼠按下没反应 | 确认键鼠插在 USB-A 口，且已按 `` ` `` 或中键开启映射 |
| 触摸转发提示请先授权 | 按第三步完成「无线调试」或「Shizuku」授权 |
| 配置损坏导致设备异常 | 上电时短接 GPIO29 与 3V3 恢复出厂，或在面板「PICO 配置 → 恢复出厂设置」 |
| 设备约 60 秒自动重启 | 插到了只供电不通信的口（充电器、劣质线、未识别的 Hub），换可通信的 USB 口 |

## 更新固件（可选）

1. 按住开发板上的 **BOOT** 键，用 USB 线连接手机插口到电脑。
2. 松开后电脑出现 **`RP2350`** U 盘。
3. 打开 [固件烧录网站](https://flash.rd5isto.top/)，用 Chrome / Edge 选择「稳定版」固件刷入即可（自动适配安卓 / 苹果）。

## 进阶

- [vPointer App 使用指南](/api/vpointer) · [PHBox Link 使用指南](/api/phboxlink) · [触屏转发](/api/touch-forwarder)
- [Lua 脚本](/api/lua-api) — 编写压枪、连招等自动化宏
- [PHLink 协议](/api/phlink) · [WebSocket API](/api/ws-api) · [串口协议](/api/serial-api) — 自研上位机与外部联动
- 全部文档见 **[文档中心](/api/)**
