# 文档

pico-hid-mapper 提供三层可编程接口，支持键盘、鼠标、**手柄**等多种输入设备的映射：

| 接口 | 传输方式 | 用途 |
|------|----------|------|
| **55 AA 控制帧** | PIO 口 Device 模式（HID / WinUSB 接口共用） | 发送控制帧控制设备（含手柄报文 CMD 0xF9 / 0xF6） |
| **WebSocket API** | ws://[ip]/ws | 自定义事件 + 实时日志双向通信 |
| **Lua 脚本 API** | 固件内 Lua 5.4.6 | 自定义按键行为、编写宏、拦截映射事件、处理手柄输入 |
| **PHLink v2 统一链路** | 原生口 WinUSB 接口 / USB 网卡 UDP 6540 / 串口 PHLink 模式 | vPointer、PHBox Link 等客户端共用的二进制协议：光标、屏幕显示、视觉、模拟输入与 MAKCU/Ferrum/KMBox 桥 |
| **视觉链路** | PHLink（WinUSB 接口 / UDP 6540） | YOLO 等视觉结果发到 `on_vision`，Lua `vision_send` 回传控制指令 |
| **串口协议（MAKCU / Ferrum / PHLink / 仅日志）** | UART 串口（GPIO2/3，115200 开口，可切速） | MAKCU 文本 + V2：键鼠注入/连点/平滑移动/遥测；也可切到 Ferrum Legacy、PHLink v2（PHBox Link）、KMBox Net 或仅日志（固定 6M 只输出 DEBUG 日志） |
| **KMBox Net** | USB 网卡 UDP（默认端口 16896，与串口协议五选一） | KMBox Net 协议：键鼠注入/平滑移动/物理键鼠屏蔽与监视，见 [串口协议](/api/serial-api) |

## 快速导航

- **[映射配置说明](/api/mapper-config)** — 映射相关详细配置与功能介绍
- **[外接显示器 / 采集卡](/api/external-display)** — 镜像 / 扩展显示下的分辨率与旋转设置
- **[触屏转发（vPointer App）](/api/touch-forwarder)** — 安卓端让手搓与开发板映射共存
- **[55 AA 控制帧](/api/hid-api)** — PIO 口 Device 模式的完整命令参考
- **[WebSocket API](/api/ws-api)** — 双向通信，自定义事件 + 实时日志
- **[Lua 脚本 API](/api/lua-api)** — 板载 Lua 开发手册
- **[视觉链路](/api/vision-link)** — vPointer 视觉结果 / 控制指令的格式与 `on_vision` / `vision_send`
- **[串口协议（MAKCU / Ferrum / PHLink / 仅日志）](/api/serial-api)** — 串口上位机控制、握手、切速、DEBUG 日志串口与 KMBox Net 说明
- **[HID 键码参考](/api/hid-code)** — 完整 HID 键盘/鼠标键码速查表

> 💡 **提示**：每个 API 参考页面均可下载对应的 Markdown 源文件，将文档喂给 AI 工具（如 Claude、ChatGPT 等），可快速生成 Lua 脚本、HID 命令帧或 WebSocket 通信代码。

## 网络参数

设备通过 USB 网卡 (CDC) 与手机直连，Pico 固定 IP 为 `192.168.73.1`（端口 80）。也可通过 vPointer 端口转发，使用手机局域网 IP + 端口 8000 访问。

| 方式 | 地址 |
|------|------|
| USB 网卡直连 | `http://192.168.73.1:80` |
| vPointer 转发 | `http://<手机IP>:8000` |
| WebSocket 直连 | `ws://192.168.73.1:80/ws` |
| WebSocket 转发 | `ws://<手机IP>:8000/ws` |
