# 文档

pico-hid-mapper 提供三层可编程接口，支持键盘、鼠标、**手柄**等多种输入设备的映射：

| 接口 | 传输方式 | 用途 |
|------|----------|------|
| **55 AA 控制帧** | 触屏转发 TCP 6532 / PIO 口 Device 模式 | 发送控制帧控制设备（含手柄报文 CMD 0xF9） |
| **WebSocket API** | ws://[ip]/ws | 自定义事件 + 实时日志双向通信 |
| **Lua 脚本 API** | 固件内 Lua 5.4.6 | 自定义按键行为、编写宏、拦截映射事件、处理手柄输入 |
| **视觉链路** | PHLink（vPointer USB 直连 / UDP 6540） | YOLO 等视觉结果发到 `on_vision`，Lua `vision_send` 回传控制指令 |
| **串口协议（MAKCU）** | UART 串口（GPIO2/3，115200 开口，可切速） | MAKCU 文本 + V2：键鼠注入/连点/平滑移动/遥测；也可切到 PHLink 模式供 PHBox Link 使用 |
| **KMBox Net** | USB 网卡 UDP（默认端口 16896，与串口协议三选一） | KMBox Net 协议：键鼠注入/平滑移动/物理键鼠屏蔽与监视，见 [串口协议](/api/serial-api) |

## 快速导航

- **[映射配置说明](/api/mapper-config)** — 映射相关详细配置与功能介绍
- **[外接显示器 / 采集卡](/api/external-display)** — 镜像 / 扩展显示下的分辨率与旋转设置
- **[触屏转发（touch_forwarder）](/api/touch-forwarder)** — 安卓端让手搓与开发板映射共存
- **[55 AA 控制帧](/api/hid-api)** — 控制帧的完整命令参考
- **[WebSocket API](/api/ws-api)** — 双向通信，自定义事件 + 实时日志
- **[Lua 脚本 API](/api/lua-api)** — 板载 Lua 开发手册
- **[视觉链路](/api/vision-link)** — vPointer 视觉结果 / 控制指令的格式与 `on_vision` / `vision_send`
- **[串口协议（MAKCU）](/api/serial-api)** — 串口上位机控制与握手、切速说明
- **[HID 键码参考](/api/hid-code)** — 完整 HID 键盘/鼠标键码速查表

> 💡 **提示**：每个 API 参考页面均可下载对应的 Markdown 源文件，将文档喂给 AI 工具（如 Claude、ChatGPT 等），可快速生成 Lua 脚本、HID 命令帧或 WebSocket 通信代码。

## 网络参数

设备通过 USB 网卡 (CDC) 与手机直连，Pico 固定 IP 为 `192.168.73.1`（端口 80）。也可通过 vPointer 端口转发，使用手机局域网 IP + 端口 8000 访问。

| 方式 | 地址 |
|------|------|
| USB 直连 | `http://192.168.73.1:80` |
| vPointer 转发 | `http://<手机IP>:8000` |
| WebSocket 直连 | `ws://192.168.73.1:80/ws` |
| WebSocket 转发 | `ws://<手机IP>:8000/ws` |
