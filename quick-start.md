# 快速开始

按顺序完成：**安装配套 App → 连接设备 → 打开配置面板 → 配置映射 → 开始使用**。进阶功能（触摸转发、视觉、轮盘）与电脑上位机见第七步。

## 你需要准备

- **RP2350 定制开发板** — 键鼠，具有数据传输功能的数据线
- **安卓手机** — 安装 [vPointer App](https://cdn.rd5isto.top/vpoint/latest.apk)（虚拟光标 / 内置配置页 / 触摸转发 / 视觉 / 轮盘）
- **苹果手机或平板（可选）** — 无需安装 App，Safari 直接使用
- **Windows 电脑（可选）** — 安装 [PHBox Link](https://cdn.rd5isto.top/phboxlink/latest.exe) 上位机（需要 [.NET Desktop Runtime 8](https://dotnet.microsoft.com/zh-cn/download/dotnet/8.0)；也可下载[完整版](https://cdn.rd5isto.top/phboxlink/latest-full.exe)）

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
  <li><strong>串口插口</strong>：电脑（PHBox Link 上位机 / 串口控制）</li>
  <li><strong>RST</strong>：重启</li>
  <li><strong>BOOT</strong>：刷机</li>
</ul>

**连线方式**

1. 键鼠 / 手柄 → USB-A 口
2. 手机 / 平板 → 「手机插口」
3. 电脑（可选）→ 「串口插口」

## 第二步：进入配置面板

设备通过手机 Type-C 口提供一个 **USB 虚拟网卡**（默认 NCM，Windows 8.1+ / macOS / Linux / Android 原生免驱），固定 IP 为 `192.168.73.1`。

- **安卓（推荐）** — 打开 vPointer App →「**配置页**」分页，配置面板直接在 App 里打开。页面会自动开启本地端口转发（优先使用 USB 直连，不依赖 Wi-Fi），无需再单独配置转发工具。
  - 右上角 ⋮ 可「用浏览器打开」或查看「地址与端口」（默认 `http://127.0.0.1:8000`）；同一 Wi-Fi 下的电脑、平板也能用其中的局域网地址访问。
  - 也可以用手机浏览器访问 `http://192.168.73.1/`，部分机型需要先断开移动数据 / Wi-Fi。
- **苹果（iPhone / iPad）** — Safari 直接打开 `http://192.168.73.1/`，不影响 Wi-Fi 上网。
- **Windows 电脑** — 浏览器直接打开 `http://192.168.73.1/`；或安装 PHBox Link 后用「控制后台」在电脑浏览器打开（见第七步）。

### 极简模式与高级模式

面板首次在 PICO 上打开默认进入**极简模式**：只有一页，按顺序完成 ① 上传屏幕截图 → ② 屏幕（尺寸/旋转）→ ③ 映射切换键 → ④ 灵敏度 → ⑤ 已连接设备 → ⑥ 光标与目标平台，底部点「保存」即可同时保存配置与设备参数。

需要编辑按键映射或使用更多功能时，点面板最下方的「**极简 | 高级**」切到**高级模式**（设备 / 映射 / FN层 / 屏幕 / 轮盘 分页）；模式选择记在浏览器里，不写入设备。

## 第三步：安装并设置 vPointer App（安卓）

[下载 vPointer App](https://cdn.rd5isto.top/vpoint/latest.apk)（Android 8.0 及以上）。它提供虚拟光标、内置配置页、触摸转发、视觉识别、WL 轮盘录制训练与脚本日志悬浮窗。

1. **首次打开**：授予悬浮窗权限；按提示关闭电池优化 / 允许后台运行，避免长时间使用被系统中断。
2. **虚拟光标**：进入「**光标**」页点「启动服务」。移动鼠标时手机屏幕上会出现虚拟光标。页面里可以：
   - 选择光标样式、调色，或上传 PNG 自定义光标；
   - 开启 / 关闭「不参与录屏/截图」（默认关闭，仅主屏生效）与「实心光标」；
   - 选择显示器；如果是双屏手机且副屏是手机自带屏，在该屏下选「**手机自带**」，否则画面比例会不对；
   - 保持「**上报屏幕方向**」开启（默认），手机旋转和外接屏分辨率会自动同步给开发板。
3. **配置页**：「配置页」分页直接打开面板，即第二步。
4. **触摸转发（可选）**：如果想在开启映射的同时保留手搓操作，到「**触摸**」页先完成**授权**，再点「开启」：
   - **无线调试**（Android 11 及以上，推荐）：打开系统「开发者选项 → **无线调试**」（需连 Wi-Fi）→ 点「使用配对码配对设备」→ 回到 vPointer 点「开始配对」，在通知栏或页面内输入 6 位配对码；
   - 或安装并启动 **Shizuku**，在 vPointer 里完成授权；
   - 映射开启时转发器自动独占触摸屏，按钮区 / 视角区由开发板处理；关闭映射或断开链路自动释放。
5. **视觉 / 轮盘（可选）**：「视觉」页做模板匹配 / 文字识别（完整视觉版还支持目标检测 YOLO），结果可发给 Lua 脚本；「轮盘」页录制一局游戏滑屏并训练 WL 轮盘，训练后一键写入开发板（同样需要先授权）。
6. 顶部标题栏右侧按钮切换 亮色 / 暗色 / 跟随系统。

各分页完整说明见 [vPointer App 使用指南](/api/vpointer)，触摸转发细节见 [触屏转发](/api/touch-forwarder)。

## 第四步：平台设置

### 苹果（iPhone / iPad）

1. **设置 → 辅助功能 → 缩放**：打开；出现放大镜时三指点击恢复。
2. **iOS：设置 → 辅助功能 → 触控 → 辅助触控**：打开；连接 Pico 后，在「辅助触控 → 指针设备 → 设备」中选择它。
3. **iPadOS：设置 → 多任务与手势**：选择「全屏幕 App」，关闭「四指与五指 App 切换」和「高效手势」。
4. **方向**：苹果不能自动检测。触控方向不对时，在「PICO 配置 → 屏幕旋转方向」或「参数配置 → 旋转 → 屏幕旋转方向」选择 0° / 90° / 180° / 270°；鼠标方向不对时调整「鼠标旋转方向」。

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

方向一般保持自动即可：vPointer 在「光标」页把手机方向与外接屏分辨率上报给开发板（「上报屏幕方向」默认开启）。方向仍不对时，在面板「PICO 配置 → 屏幕旋转方向」或「参数配置 → 旋转 → 屏幕旋转方向」手动调整即可。

> 「参数配置 → 光标」里的「WinUSB 接口（PHLink）」默认开启：vPointer / PHBox Link 优先走 USB 直连（光标、显示信息、视觉、模拟输入等），不可用时自动回退到 USB 网卡。首次使用 USB 直连时系统会询问是否允许访问 USB 设备，选择 vPointer 并勾选「始终允许」。不需要 USB 直连时可关闭并保存。

## 第五步：配置设备与映射

### 校准屏幕与旋转方向

1. **上传游戏截图** — 作为映射参考背景，用来校准屏幕坐标，否则虚拟光标的位置会错乱。
2. **检查方向** — 安卓按第四步确认即可；苹果不能自动检测，按第四步手动设置屏幕与鼠标方向。

### 编辑并保存映射

> 极简模式下请先切到「高级」模式（面板最下方「极简 | 高级」）。

1. 点击屏幕对应位置放置触摸点，再按一下要绑定的键即可完成映射（也支持点选鼠标 / 手柄按键）。
2. 触摸点可拖动调整位置；选中触点后滚动滚轮可调整作用半径。
3. 确认无误后，点击底部的「**保存**」写入当前槽位并应用配置。

> 💡 **快捷切换槽位**：Pico 最多支持 9 个配置槽位，按「修饰键 + 数字行 1~9」可在槽位间快速切换（修饰键默认左 Alt，可在「参数配置」里改成其它按键）。

详细说明见：[映射配置说明](/api/mapper-config)

## 第六步：开始使用

1. 移动鼠标 → 安卓屏幕上出现 **虚拟光标**（vPointer，需保持运行）；苹果由系统显示 **鼠标 / 触控板**
2. **按下 `` ` `` 键（ESC 下方）或鼠标中键，开启映射模式**（再按一次关闭）
3. 需要核对触点落点时，点击顶栏的「**触控预览**」，在实机上查看触摸位置
4. 如果开启了 vPointer 的触摸转发：映射开启期间手搓触摸照常可用，按钮区 / 视角区同样按映射生效

> ⚠️ **映射模式没开，所有映射都不会生效。**
>
> **开启后：**
> - **WASD** → 控制轮盘（游戏虚拟摇杆）
> - **鼠标移动** → 控制视角
> - **第五步配置的按键** → 在对应位置产生触屏操作
>
> **关闭后：** 鼠标只移动虚拟光标，按键不触发映射。默认开关为 `` ` `` 与鼠标中键，可在「映射 → 映射切换按键」中修改。

## 第七步：进阶功能与电脑上位机（可选）

### 手机端（vPointer）

- **触摸转发**：手搓与映射共存，见[触屏转发](/api/touch-forwarder)。
- **视觉识别**：模板匹配 / 文字识别（标准版）与目标检测 YOLO（完整视觉版）；结果经 PHLink 发给板子 Lua 的 `on_vision`，格式见[视觉链路](/api/vision-link)。
- **WL 轮盘**：录制滑屏 → App 内训练 → 写入开发板，再在面板「轮盘」分页把轮盘类型选为 **WL 轮盘**。
- **性能测试**：在「光标 → 性能测试」测端到端触屏延迟 / 丢失 / 回报率；光标异常时「诊断 → 导出日志」。

### 电脑端（PHBox Link）

[下载 PHBox Link](https://cdn.rd5isto.top/phboxlink/latest.exe)（Windows；标准版需 .NET Desktop Runtime 8，也可下载[完整版](https://cdn.rd5isto.top/phboxlink/latest-full.exe) 自带运行时）。要求开发板固件 **v9.0.0 及以上**。

1. 安装并打开 PHBox Link。
2. 连接开发板（二选一，程序自动识别）：
   - **串口**：数据线接板载「串口插口」，面板「参数配置 → 控制协议」保持 **PHLink**（默认）；
   - **PIO 口 WinUSB**：把 PIO 口工作模式切到 **Device** 角色，Windows 自动识别，无需选协议。
3. 常用功能（各功能独立开关，可同时开启）：
   - **控制后台**：在电脑浏览器打开开发板配置面板（默认端口 8899，可设为仅本机或允许局域网）；
   - **虚拟串口**：在电脑生成 PHBox 虚拟 COM 口，让 MAKCU / Ferrum 等原有软件经 PHLink 照常使用；驱动内嵌在程序中，可一键安装 / 更新 / 卸载；
   - **光标与映射**：把开发板的虚拟光标显示在电脑屏幕上（光标类型选「PHBox Link 光标」）；可调样式（含 GIF 动图）、背景色和映射区域，也可覆盖开发板的旋转方向与分辨率；
   - **键鼠转发**：把电脑上的键盘、鼠标、手柄转发给开发板（默认 `Ctrl + Alt + Q` 开始 / 释放独占）。
4. 详细说明见 [PHBox Link 使用指南](/api/phboxlink)。

## 进阶

- 了解 [PHLink 协议](/api/phlink)，用 vPointer / PHBox Link 或自研上位机经 USB / UDP / 串口控制设备
- 学习 [Lua 脚本](/api/lua-api) 编写自定义宏，实现压枪、连招、一键丢弃等高级功能
- 通过 [WebSocket API](/api/ws-api) 或 PHLink（LUA_EVENT）向 Lua 发送自定义指令，实现外部程序联动
- 使用 [串口协议](/api/serial-api)（MAKCU / Ferrum Legacy / PHLink / KMBox Net / 仅日志），通过板载 USB 转串口或 USB 网卡控制设备

映射配置说明、各接口完整文档（PHLink 协议 / WebSocket / Lua 脚本 / 串口协议 / KMBox Net）与键码参考，见 **[文档中心](/api/)**。

## 常见问题

| 问题 | 解决 |
|------|------|
| 设备未识别 | 换一根 USB 2.0 数据线 |
| 安卓打不开配置面板 | 用 vPointer 的「配置页」分页直接打开（会自动转发，USB 直连优先）；也可以浏览器访问 `http://192.168.73.1/`（部分机型需先断开移动数据 / Wi-Fi） |
| 苹果打不开配置面板 | 连接后 Safari 打开 `http://192.168.73.1/`；若仍不行，拔插一次数据线并确认系统已识别 USB 网卡 |
| 键鼠按下无反应 | 确认键鼠已插在 USB-A 主机口，且映射已开启（默认 `` ` `` 或鼠标中键），见第五、六步 |
| 配置保存失败 | 检查 JSON 格式是否正确；查看 WebSocket 日志 |
| 触摸转发 / 轮盘提示请先授权 | 完成「无线调试」或「Shizuku」授权（见第三步） |
| 触摸转发只能转发、无法独占触摸屏 | 无线调试直连受系统限制会出现这种情况；改用 Shizuku 授权即可独占 |
| PHBox Link 找不到开发板 / 光标不显示 | 确认固件为 v9.0.0+、控制协议为 PHLink（或 PIO 口为 Device 角色）、光标类型选了「PHBox Link 光标」；详见 [PHBox Link 指南](/api/phboxlink) |
| 配置损坏导致设备异常/无法启动 | 上电时短接 GPIO29 与 3V3（开机自动清除全部配置），或连接配置面板后执行恢复出厂设置 |
| 设备每约 60 秒自动重启一次 | 设备仅在 USB 被主机成功识别（枚举+配置）时持续运行；插在**只供电不通信**的口（充电器、劣质线、未识别的 Hub）上会周期性重启，属正常保护行为，换可通信的 USB 口即可 |

## 更新固件（可选）

开发板出厂时已预刷基础固件，开箱即可使用。需要升级或重新刷入时：

1. **按住板子上的 BOOTSEL 按钮**
2. 保持按住，用 USB 线将 **手机 Type-C 口** 连接到电脑
3. 松开 BOOTSEL → 电脑出现名为 **`RP2350`** 的 U 盘
4. 用 **Chrome / Edge** 打开 [固件烧录网站](https://flash.rd5isto.top/)，选择「稳定版」固件

> 稳定版固件会自动适配安卓 / 苹果，无需单独选择 iOS 固件。后续升级重复此步骤即可覆盖。
