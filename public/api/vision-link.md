# 视觉链路

> 📥 **下载此API文档**：<a href="/api/vision-link.md" download>vision-link.md</a>

vPointer App 完成 YOLO 等视觉识别后，通过**已有 55 AA 帧**把结果发给板子；板子把完整消息交给 Lua 的 `on_vision(kind, data)`。Lua 需要回传控制指令时调用 `vision_send(cmd, data)`，板子用新帧头 **55 AB** 发给 App。App 收到后写入视觉日志；其中保留指令 `0x02` / `0x03` 会**暂停 / 恢复识别**，其余 `cmd` 只记日志。

- 传输通道：**USB 直连（WinUSB vendor bulk）与 TCP 6536 使用完全同一套帧**，板子与 App 按当前链路（USB 优先，否则 TCP）互发。
- 前提：vPointer 的**光标服务正在运行**（链路、HOST_INFO 心跳与视觉发送都挂在该服务上），并且板端固件支持视觉链路。
- 整帧上限 **64 字节**（单个 USB bulk 包）；一条完整的视觉消息 body 上限 **1024 字节**，超出单帧时自动分片、在板端重组。

## App → 板子（视觉结果）

沿用 55 AA 状态帧，命令字节 **`0x56`**：

```
55 AA | LEN | 0x56 | VCHUNK...
LEN = 1 + len(VCHUNK)，整帧总长 = 4 + len(VCHUNK) ≤ 64B
```

**VCHUNK 布局**：

| 偏移 | 字段 | 类型 | 说明 |
|------|------|------|------|
| 0 | flags | u8 | bit0 = FIRST（首片）｜bit1 = LAST（末片）｜bits2–4 = KIND｜bits5–7 = VER（必须为 0） |
| 1 | msg_seq | u8 | 同一条消息的各分片相同；序号/类型不匹配的分片被丢弃 |
| 2–3 | total_len | u16 LE | 仅 `FIRST && !LAST`（多片首片）时存在：完整 body 长度 |
| 之后 | chunk | bytes | 本片 body 数据 |

- 单帧完整消息（FIRST=1 且 LAST=1）：body ≤ **58 字节**。
- 分片：首片最多 56 字节 body（2B VCHUNK 头 + 2B total_len + 56 = 60 → 帧 64）；续片/尾片最多 58 字节。
- `KIND`：`0` = YOLO/检测、`1` = OCR（预留）、`2` = 模板匹配（预留）、`3` = 控制指令（板 → App）。

### KIND 0：YOLO 检测结果 body

```
[count u8]
循环 count 次，每条 8 字节：
  +0  class_id  u8
  +1  score     u8    0..100（百分比）
  +2  b0
  +3  b1
  +4  b2
  +5  b3
  +6  b4
  +7  b5
```

**后 6 字节（b0–b5）不是 3 个 u16，也没有"中心点/尺寸"字段。** 它们是 4 个 12-bit 坐标打包成的 48-bit 小端整数：

```
packed = x1 | (y1 << 12) | (x2 << 24) | (y2 << 36)
```

| 字节 | 内容 |
|------|------|
| b0 | x1 低 8 位 |
| b1 | x1 高 4 位（低半字节）｜y1 低 4 位（高半字节） |
| b2 | y1 高 8 位 |
| b3 | x2 低 8 位 |
| b4 | x2 高 4 位（低半字节）｜y2 低 4 位（高半字节） |
| b5 | y2 高 8 位 |

- `x1, y1, x2, y2` 是检测框的**左上角与右下角**，各 12-bit，按**整屏**归一化到 `0..4095`。与识别区域（ROI）无关：ROI 只决定模型看哪一块，坐标已映射回整屏。
- 转屏幕像素：`px = round(x * 屏幕宽 / 4095)`，`py = round(y * 屏幕高 / 4095)`。屏幕中心约为 `(2048, 2048)`（0..4095 的中点是 2047.5）。
- 解码（Lua）：

```lua
local b0, b1, b2, b3, b4, b5 = string.byte(data, pos + 2, pos + 7)
local x1 = b0 | ((b1 & 0x0F) << 8)
local y1 = (b1 >> 4) | (b2 << 4)
local x2 = b3 | ((b4 & 0x0F) << 8)
local y2 = (b4 >> 4) | (b5 << 4)
```

- 单帧 body ≤ 58 字节时最多 **7 个目标**；更多目标会自动分片（完整 body ≤ 1024 字节，最多约 127 个目标）。

## 板子 → App（Lua 控制指令）

新帧头 **`55 AB`**（避开 11 字节光标包的 `55 AA` 前缀）：

```
55 AB | LEN | VCHUNK...
LEN = len(VCHUNK)，整帧总长 = 3 + len(VCHUNK) ≤ 64B
```

- VCHUNK 布局同上，KIND 固定为 `3`。
- body = `[cmd u8][data...]`：`cmd` 取 `0..255`，`data` 最多 **256 字节**。
- 仅当 App 在 HOST_INFO 状态帧里置位 `flags bit2 (VISION_CAP)` 且链路在线时板子才发送；旧 App / 旧固件互相忽略。
- USB 通道上 55 AB 帧与 11 字节光标包共用 vendor IN 流，按帧头区分；发送控制帧时板子会暂停光标写入，避免字节交错。
- App 收到后写入视觉日志（`收到视觉控制指令：cmd=0x.. data=NB [hex] → 动作`）。

### 控制指令

| cmd | data | 含义 |
|-----|------|------|
| `0x01` | 自定义 | 示例/通用指令，App 只记日志 |
| `0x02` | 空 | **暂停识别**：采集继续但丢弃帧、不推理、不回传 YOLO 结果，清空悬浮框 |
| `0x03` | 空 | **恢复识别**：恢复正常推理与结果回传 |

- 暂停/恢复只在 vPointer 的视觉采集服务运行时生效；服务未运行时指令只记日志。
- 暂停期间不向板子发送 YOLO 帧（`on_vision` 不再收到 kind=0 消息）；恢复后自动继续。重复的暂停/恢复指令幂等。
- Lua 用法：`vision_send(0x02)` 暂停，`vision_send(0x03)` 恢复（`data` 可省略）。

## Lua API

| API | 参数 | 返回 | 说明 |
|-----|------|------|------|
| `on_vision(kind, data)` | `kind`: 整数（0=YOLO，1=OCR 预留，2=模板 预留，3=控制）；`data`: 二进制字符串（完整 body） | 忽略 | 收到一条完整视觉消息时调用。广播入口，**无需 enable_listen**，无拦截语义。 |
| `vision_send(cmd, data)` | `cmd`: 0..255；`data`: 二进制字符串，≤256 字节（可省略） | bool | 发一条控制指令给 App。入队成功返回 true；未连接到支持视觉的 App 或队列满返回 false。非阻塞。保留 `cmd`：`0x02` 暂停识别、`0x03` 恢复识别。 |

- `on_vision` 按推理帧率触发（常见 60–120 帧/秒）：**不要每帧 print、不要用 `tick()` 轮询**；需要日志或限频发送控制指令时用 `get_now_us()` 节流。回调必须尽快返回。
- 板端只保留最新未读消息（Lua 处理慢时旧消息被丢弃，不堆积延迟）。
- `vision_send` 只有 2 条排队槽位；`data` 连同 `cmd` 最多 257 字节，超过单帧 59 字节 body 的部分由板端自动分片成多个 55 AB 帧。
- 常用控制：`vision_send(0x02)` 让 App 暂停识别，`vision_send(0x03)` 恢复识别（只在 vPointer 视觉采集服务运行时生效，幂等）。
- `data` 是二进制字符串，用 `string.byte` / `string.unpack` 按字节读取，不要当文本处理。

## 排查

- **`on_vision` 完全不触发**：确认 vPointer 的「光标」页里**光标服务在运行**（USB 直连或 TCP 6536 任一已连接），视觉页已开始采集且模型加载完成，并且未处于「识别已暂停」状态（暂停时不再回传 YOLO 帧）。
- **`vision_send` 返回 false**：App 未连接、App 版本过旧不支持视觉（未置位 VISION_CAP），或 2 条队列已满。
- TCP 与 WinUSB 协议一致；切换通道不需要改脚本。
