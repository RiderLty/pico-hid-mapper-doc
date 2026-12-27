# PHLink v2 协议

> 📥 **下载此API文档**：<a href="/api/phlink.md" download>phlink.md</a>

PHLink v2 是设备对外的统一二进制链路协议，vPointer、PHBox Link、触屏转发器以及自研上位机都通过它和设备通信。

> 旧的 `55 AA` 控制帧、PIO 口 Device 模式的 HID 接口、PHLink v1（`A5 5A`）以及 TCP 6535/6536 等旧链路均已删除，由本协议取代。不兼容旧固件 / 旧客户端，也不做协议降级。

同一套协议承载：会话管理（握手、心跳、请求/应答、去重、订阅）、显示方向与分辨率同步、虚拟光标推送、视觉结果与控制、模拟输入（鼠标 / 键盘 / 手柄含六轴 / 触摸 / Lua 自定义事件），以及第三方协议桥（**MAKCU / Ferrum Legacy / KMBox Net** 的原始字节经本协议透传；这些属于各自的第三方协议，命令与帧格式以上位机或官方文档为准，本文只说明 PHLink 的封装方式）。

> PHLink 不做授权门控：任何会话都可以使用其中命令，设备处理命令时不看来源。

---

## 1. 传输通道

### 1.1 通道对比

| 通道 | 设备侧入口 | 会话号 | 单帧 payload 上限 | 空闲超时 |
|---|---|---|---|---|
| 原生口 USB（WinUSB） | vendor 接口 `FF/56/51`，EP `0x08` OUT / `0x88` IN，bulk 64B | 1 | 1024 | 10s |
| USB 网卡 UDP 6540 | `192.168.73.1:6540`（按源 IP + 源端口区分会话，最多 4 个） | 2..5 | 1024 | 10s |
| 串口（PHLink 模式） | UART GPIO2/3，115200 8N1 开机，可 `SET_BAUD` 切速 | 6 | 512 | 3s |
| PIO 口 WinUSB（Device 角色） | `2E8A:C9D2`，EP `0x01` OUT / `0x81` IN | 7 | 1024 | 10s |

各通道能力差异：

| 能力 | 原生口 USB | UDP 6540 | 串口 PHLink | PIO WinUSB |
|---|---|---|---|---|
| `SET_BAUD` 切速 | — | — | ✓ | — |
| 显示消息 `0x20` / `0x21` | ✓ | ✓ | ✓ | ✓ |
| 订阅 `POINTER` / `MAKCU_EVENT` | ✓ | ✓ | ✓ | ✓ |
| 订阅 `VISION_CONTROL` / `TOUCH_LOCK` | ✓ | ✓ | — | — |
| 视觉结果 `0x30..0x32` / 控制 `0x40..0x4F` | ✓ | ✓ | — | — |
| 模拟输入 `0x50..0x54` | ✓ | ✓ | ✓ | ✓ |
| 协议桥 `0x60..0x63` | ✓ | ✓ | ✓ | ✓ |

> 串口与 PIO WinUSB 的 `SUBSCRIBE` 只支持 bit0 / bit1（`POINTER`、`MAKCU_EVENT`），其它位会被清掉；视觉与触摸锁走原生 USB / UDP。

### 1.2 原生口 USB vendor 接口

- class `0xFF` / subclass `0x56` / protocol `0x51`，接口字符串 `PHLink`；EP `0x08` OUT / `0x88` IN，bulk 64B；追加在配置描述符末尾。
- 开关：「参数配置 → 光标 → WinUSB 接口（PHLink）」（`param_cfg` 位 `USB_LINK`，**默认开启**），保存后 USB 热重载生效。
- 主机按接口 class / subclass / protocol 匹配，不要按 VID/PID（设备身份可由用户配置）。
- 字节流，按 §2.1 解析。
- 主机每次读 IN 的长度必须等于 `wMaxPacketSize`（64 字节）：设备不发 ZLP，帧长恰为 64 的整数倍时，更大的读缓冲会一直等到超时。
- 会话建立前设备只写 HELLO 应答（或 `HANDSHAKE_REQUIRED` 应答），不推送任何事件。
- 主机重新打开接口时 IN 管道可能残留上一会话的半帧：客户端在收到 nonce 匹配的 HELLO 应答之前，应丢弃其它一切帧。

### 1.3 USB 网卡 UDP 6540

- 设备在 USB 网卡地址 `192.168.73.1` 监听 **UDP 6540**（子网第三段随固件配置，默认 73）。客户端主动发起，设备把应答与推送发回客户端的源地址与端口。
- 一个 UDP 数据报恰好一帧，长度必须等于 `14 + len`，最大 `14 + 1024 = 1038` 字节（不会被 IP 分片），不做跨数据报组帧。
- 按源 IP + 源端口识别会话，最多 4 个（会话号 2..5）；已满时新的 HELLO 回 `BUSY`（设备优先淘汰已超时会话）。
- **客户端必须把 socket 绑定到 USB 网卡**，否则安卓会按默认网络（通常是 Wi-Fi）路由导致包发不出去：
  - 安卓 App：通过 `ConnectivityManager` 找到该网卡对应的 `Network`，调用 `network.bindSocket(DatagramSocket)`；
  - 手机上的原生程序（adb / root）：用 `getifaddrs` 找出地址为 `192.168.73.x` 的网卡名，对 socket 设置 `SO_BINDTODEVICE`。
- UDP 不可靠：需要确认的命令用 `ACK_REQ`，状态类消息靠周期重发。
- 网卡被热键关闭后 UDP 不可用（恢复方式见 [原理说明](/api/principles)）。

### 1.4 串口（PHLink 模式）

- 仅当「参数配置 → 控制协议」选 **PHLink**（`param_cfg` slot[11] = 3，默认值）时，UART 使用本协议；其它取值保持 MAKCU / Ferrum Legacy / KMBox Net 各自原生协议（见 [串口协议](/api/serial-api)）。
- 上电 115200 8N1，按 §2.1 解析，带 50ms 帧间超时；会话号 6，payload 上限 512。
- 切速见 `SET_BAUD`（§4.2）。
- PHBox Link 会在本机提供一个虚拟串口，原有 MAKCU / Ferrum 客户端连这个虚拟串口时，命令经 `0x60` / `0x62` 子命令透传。

### 1.5 PIO 口 WinUSB（Device 角色）

PIO 口工作在 Device 角色时枚举为**单接口 WinUSB 设备**，供 PHBox Link 直连：

- 设备标识 `2E8A:C9D2`，`bcdUSB 0x0210`，`bcdDevice 0x0301`，序列号 = 芯片 UID。
- 接口 0：class `0xFF` / subclass `0x00` / protocol `0x00`，接口字符串 `PHLink`；EP `0x01` bulk OUT、EP `0x81` **中断** IN（bInterval 1ms），`wMaxPacketSize` 64。
  - IN 不能用 bulk：经 hub 时主机 / TT 连续轮询会在同一笔传输里累计多次错误导致端点 halt；中断端点每帧只轮询一次，实测稳定。
- BOS 带 WebUSB 与 MS OS 2.0（Compatible ID `WINUSB` + DeviceInterfaceGUID `{3F2D7A90-1B64-4B9C-AD6E-6C7C76C9D102}`），Windows 8.1+ 自动绑定 `winusb.sys`，无需 INF / Zadig。
- 会话号 7，**core1** 执行（与串口同路径）；payload 上限 1024，无 `SET_BAUD`，帧间超时 50ms，空闲超时 10s。
- **分包传输**：bulk 单包最大 64B，每 ms 包数有限，设备执行重任务时可能暂时 NAK。设备把待发字节合并成 ≤64B 的包逐包写出（发送环 2048B，满则**整帧丢弃**，不发半帧）。主机侧：
  - 读：每次读 64B，保持多个重叠读在途；读超时**不取消**在途读（取消会丢已到达的包）；
  - 写：按整帧攒批写出，不设写超时（设备忙时 NAK 由主机控制器重试），积压超上限时丢最旧的整帧；
  - 请求超时下限 **400ms**（高于 §3.3 的建议值）；HELLO / PING 至少重试 2 次。
- 与 §1.2 相同：设备不发 ZLP，主机读长度须为 64；重开接口时在收到 nonce 匹配的 HELLO 应答前丢弃残留半帧。
- 旧 PIO HID 接口、`55 AA` 控制帧与旧 PID `0xC9D1` 已删除，旧 WebHID 工具不再适用于当前固件。

---

## 2. 帧格式（L1）

```
偏移  长度  字段     说明
0     4     magic    "PHLK" = 50 48 4C 4B
4     1     ver      = 2
5     1     type     消息类型（§4）
6     1     flags    bit0 RSP（应答）  bit1 ACK_REQ（请求）  bit2..7 必须为 0
7     1     chan     必须为 0
8     2     seq      u16 LE
10    2     len      payload 长度 u16 LE
12    len   payload
12+len 2    crc      u16 LE，CRC-16/CCITT-FALSE，覆盖偏移 0..12+len-1（magic 到 payload 末尾）
```

- 帧开销 14 字节。`RSP` 与 `ACK_REQ` 不能同时置位。
- CRC-16/CCITT-FALSE：poly `0x1021`，init `0xFFFF`，不反射，xorout `0`；`"123456789"` → `0x29B1`。
- **合法帧**：magic 匹配、`ver == 2`、flags 保留位为 0 且不同时置 RSP|ACK_REQ、`chan == 0`、`len <= 当前接收上限`、CRC 正确。任一不满足即为非法帧。
- **接收上限**：握手前 128；握手后为本端在 HELLO 中声明的 `max_payload`（本固件各通道见 §1.1）。发送方不得发送超过对端声明上限的帧。
- 多字节字段一律**小端**；字符串一律 UTF-8，不带结尾 0。

### 2.1 字节流解析（USB、UART、PIO WinUSB）

帧首尾相接。接收方维护一个候选缓冲：

1. 在缓冲中查找 magic；magic 之前的字节丢弃（缓冲末尾若是 magic 的前缀则保留等待）。
2. 收满 12 字节头后检查 `ver / flags / chan / len`；不合法 → 丢弃候选起点的 1 个字节，回到 1。
3. 收满 `14 + len` 字节后校验 CRC；失败 → 丢弃候选起点的 1 个字节，回到 1（已缓冲的后续字节参与重新查找，真实帧不会因为前面一帧损坏而丢失）。
4. 成功 → 交付该帧，从缓冲中移除 `14 + len` 字节，回到 1。

UART 与 PIO WinUSB 另有**帧间超时**：缓冲非空且 50ms 内没有新字节时，按第 3 步的失败处理。损坏的长度字段最多让后续帧延迟一个超时周期，而不会把它们吞掉。

### 2.2 数据报解析（UDP）

一个 UDP 数据报恰好装一帧：长度必须等于 `14 + len` 且该帧合法，否则整个数据报丢弃。不做跨数据报组帧，也不允许一个数据报装多帧。

---

## 3. 会话层（L2）

### 3.1 会话生命周期

- 客户端连上后**第一帧必须是 HELLO 请求**。HELLO 成功即建立会话；已建立的会话再收到 HELLO 视为**新会话**（重置该会话全部状态：去重表、订阅、输入保持状态，nonce 换新）。
- **握手前**设备只处理 `HELLO` 与 `PING`；其它请求回应答 `HANDSHAKE_REQUIRED`，其它事件丢弃。
- **存活**：客户端发来的任何合法帧都刷新会话存活时间。客户端空闲超过 2s（UART 1s）应发一个 `PING` 事件保活；超过空闲超时（§1.1）即关闭会话。
- 客户端主动结束发 `GOODBYE`。USB 拔出 / 接口关闭、UART 切走 PHLink 模式也关闭对应会话。
- **会话关闭时设备**：释放该会话经 `INPUT_*` 按下的全部按键 / 鼠标键 / 触点、清除订阅、丢弃协议桥解析状态、使该会话的显示上报 / 覆盖失效。
- 设备只做被调方：从不发出 `ACK_REQ` 请求，只发应答与推送事件。

### 3.2 seq

- 每个会话每个方向各一个 u16 计数器：**发送请求或事件**时取当前值后加 1（回绕）。
- 应答不消耗计数器，`seq` 回显所应答请求的 seq。
- 事件的 seq 可用于统计丢帧，但不要求连续。

### 3.3 请求 / 应答

- 请求：`flags = ACK_REQ`。接收方**必须**回且只回一个应答：`flags = RSP`，`type` 与请求相同，`seq` 回显。
- 应答 payload 统一为：

```
[0..1]  status  u16（§3.5）
[2..]   body    各命令自定义（可为空）
```

- 调用方超时未收到应答时，用**相同 seq、相同 payload** 重发。建议超时：USB / UDP 300ms（PIO WinUSB 下限 400ms），UART `max(50ms, 3 × 本帧传输时间)`；最多重发 3 次，仍失败报给上层。
- 同一会话内可以同时有多个请求在途（流水线），设备按到达顺序执行。
- **去重（设备侧）**：每个会话记住最近 4 个已执行请求的 seq 及应答。收到重复 seq 的请求时**不再执行**，直接重发缓存的应答；若该应答 body 超过 60 字节未缓存，则回 `DUPLICATE`（表示已执行，原应答已丢失）。去重表在新 HELLO 时清空。
- 应答可以延迟发出（例如 KMBox 平滑移动完成后才应答）。延迟期间收到同 seq 的重发请求直接忽略。
- 设备收到**未知 type**：是请求则回 `UNKNOWN_TYPE`，是事件则丢弃。

### 3.4 设备发送优先级

帧不能交错，优先级只在帧边界生效。设备发送顺序：应答 > `POINTER` > `MAKCU_EVENT` > 视觉控制 > 其它推送。

设备发出的单帧 payload 不超过 300 字节（应答体除外，应答体按对端上限），避免大帧卡住光标。

### 3.5 状态码（u16）

| 值 | 名称 | 含义 |
|---|---|---|
| 0x0000 | OK | 成功 |
| 0x0001 | UNKNOWN_TYPE | 不认识的消息类型 |
| 0x0002 | INVALID_PAYLOAD | payload 长度 / 字段非法 |
| 0x0003 | HANDSHAKE_REQUIRED | 未握手 |
| 0x0004 | BUSY | 资源不足 / 会话已满 / 队列满，可稍后重试 |
| 0x0005 | UNSUPPORTED | 本固件或本传输不支持 |
| 0x0006 | TOO_LARGE | 超过上限 |
| 0x0007 | DUPLICATE | 重复请求，已执行过，原应答未缓存 |
| 0x0008 | INTERNAL | 设备内部错误 |

---

## 4. 消息格式

### 4.1 消息一览

| type | 名称 | 方向 | 说明 |
|---|---|---|---|
| `0x01` | HELLO | 客户端 → 设备（请求） | 握手建立会话 |
| `0x02` | PING | 双向 | 保活 / 测往返时延 |
| `0x03` | GOODBYE | 客户端 → 设备（事件） | 主动关闭会话 |
| `0x04` | SUBSCRIBE | 客户端 → 设备（请求） | 订阅推送主题 |
| `0x05` | SET_BAUD | 客户端 → 设备（请求，仅串口） | 切换串口波特率 |
| `0x20` | APP_DISPLAY_STATE | 客户端 → 设备 | 上报屏幕方向 / 分辨率事实 |
| `0x21` | HOST_DISPLAY_OVERRIDE | 客户端 → 设备 | PC 覆盖屏幕方向 / 分辨率 |
| `0x22` | POINTER | 设备 → 订阅者 | 虚拟光标状态推送 |
| `0x23` | TOUCH_LOCK | 设备 → 订阅者；也可查询 | 触摸屏独占 / 释放 |
| `0x30` | DETECT_RESULT | 客户端 → 设备 | YOLO 检测结果 |
| `0x31` | OCR_RESULT | 客户端 → 设备 | OCR 结果 |
| `0x32` | TEMPLATE_RESULT | 客户端 → 设备 | 模板匹配结果 |
| `0x40` | VISION_PAUSE | 设备 → 订阅者 | 暂停识别 |
| `0x41` | VISION_RESUME | 设备 → 订阅者 | 恢复识别 |
| `0x42` | OCR_REQUEST | 设备 → 订阅者 | OCR 按需识别 |
| `0x43` | OCR_CONFIG | 设备 → 订阅者 | 修改 OCR 配置 |
| `0x44` | TEMPLATE_REQUEST | 设备 → 订阅者 | 模板匹配按需识别 |
| `0x50` | INPUT_MOUSE | 客户端 → 设备 | 鼠标状态快照 + 增量 |
| `0x51` | INPUT_KEYBOARD | 客户端 → 设备 | 键盘 256 位位图快照 |
| `0x52` | INPUT_GAMEPAD | 客户端 → 设备 | 手柄（含六轴）状态快照 |
| `0x53` | INPUT_TOUCH | 客户端 → 设备 | 外部原生触摸触点 |
| `0x54` | LUA_EVENT | 客户端 → 设备 | Lua `on_custom_event` 文本事件 |
| `0x60` | MAKCU | 客户端 → 设备 | MAKCU 原始协议字节（协议桥） |
| `0x61` | MAKCU_EVENT | 设备 → 订阅者 | MAKCU 异步输出 |
| `0x62` | FERRUM | 客户端 → 设备 | Ferrum Legacy 原始协议字节（协议桥） |
| `0x63` | KMBOX | 客户端 → 设备 | KMBox Net 数据包（协议桥） |

### 4.2 会话类（0x01–0x05）

#### `0x01 HELLO`（客户端 → 设备，必须为请求）

请求 payload：

```
[0..3]  nonce        u32  客户端每次新建会话随机生成
[4..5]  max_payload  u16  客户端能接收的最大 payload（≥ 128）
[6]     name_len     u8   0..32
[..]    name         UTF-8 客户端名称（如 "vPointer"、"PHBox Link"）
[..]    ver_len      u8   0..32
[..]    ver          UTF-8 客户端版本
```

应答 body（`status = OK` 时）：

```
[0..3]  nonce        u32  回显
[4..5]  max_payload  u16  设备在本会话能接收的最大 payload
[6]     session_id   u8   设备分配的会话编号（Lua on_vision 的 src、日志中使用）
[7]     reserved     u8   = 0
[8..11] features     u32  本固件支持的功能位（见下表）
[12]    board_len    u8   0..32
[..]    board        UTF-8 板型（如 "pico2"）
[..]    fw_len       u8   0..32
[..]    fw           UTF-8 固件版本（如 "v9.2.1"）
```

`features` 位（客户端应按应答中的实际值判断，不要按通道硬编码）：

| 位 | 功能 |
|---|---|
| 0 | MAKCU 子命令 |
| 1 | FERRUM 子命令 |
| 2 | KMBOX 子命令 |
| 3 | INPUT_MOUSE / INPUT_KEYBOARD |
| 4 | INPUT_GAMEPAD |
| 5 | INPUT_TOUCH |
| 6 | 视觉结果 / 视觉控制 |
| 7 | POINTER 推送 |
| 8 | SET_BAUD（仅串口会话置位） |
| 9 | TOUCH_LOCK |
| 10..31 | 保留 0 |

#### `0x02 PING`

- 请求（`ACK_REQ`）：body 0..16 字节任意数据；应答 body 原样回显。用于测往返时延。
- 事件：仅保活，无应答（握手前也可发送）。

#### `0x03 GOODBYE`（客户端 → 设备，事件，无 body）

设备立即关闭该会话并清理（§3.1）。请按事件发送（不带 `ACK_REQ`）。

#### `0x04 SUBSCRIBE`（客户端 → 设备，请求）

请求 payload（4 字节，整份覆盖，`0` = 全部取消）：

```
[0..3]  topics  u32  订阅集合
```

应答 body 为实际生效的 `topics u32`（不支持的位被清掉）。

| 位 | 主题 | 推送的消息 |
|---|---|---|
| 0 | POINTER | `0x22 POINTER` |
| 1 | MAKCU_EVENT | `0x61 MAKCU_EVENT` |
| 2 | VISION_CONTROL | `0x40..0x4F` 视觉控制（客户端作为视觉提供方） |
| 3 | TOUCH_LOCK | `0x23 TOUCH_LOCK` |
| 4..31 | 保留 | |

#### `0x05 SET_BAUD`（客户端 → 设备，请求，仅 UART）

请求 payload：`baud u32 LE`，范围 **9600..6000000**。应答 status：`OK` / `INVALID_PAYLOAD`（长度或速率非法）/ `UNSUPPORTED`（非串口会话）/ `BUSY`（切速或确认进行中）。

流程：

1. 设备以**旧速率**发出 OK 应答并排空发送队列；
2. 等 50ms 后切换 UART 到目标速率；
3. 客户端收到 OK 后同样切换，并**立即**以新速率发一个 `PING` 请求；
4. 设备在 1s 内以新速率收到任意合法帧即确认，否则回落 115200；
5. 速率不持久化，重启恢复 115200。切速不影响会话（去重表、订阅保持）。

### 4.3 显示与光标（0x20–0x23）

#### `0x20 APP_DISPLAY_STATE`（客户端 → 设备，事件）

上报**事实**快照。状态变化时立即发送，并每 2s 重发；设备 10s 未收到即视为失效；会话关闭也使其失效。

| 偏移 | 字段 | 类型 | 说明 |
|---|---|---|---|
| 0 | flags | u8 | bit0 有外接屏，bit1 光标目标屏是外接屏，bit2..7 = 0 |
| 1 | rotation | u8 | 当前生效方向 0..3（0=0° / 1=90° / 2=180° / 3=270°） |
| 2–3 | reserved | u16 | = 0 |
| 4–5 | int_w | u16 | 内置屏宽（当前方向） |
| 6–7 | int_h | u16 | 内置屏高 |
| 8–9 | ext_w | u16 | 外接屏模式分辨率宽（无外接为 0） |
| 10–11 | ext_h | u16 | 外接屏模式分辨率高 |

payload 必须恰好 12 字节，`flags` 只能为 0..3，`rotation <= 3`。声称有外接屏却给 0 尺寸时按无外接处理。

#### `0x21 HOST_DISPLAY_OVERRIDE`（客户端 → 设备，事件或请求）

PC 下发的**覆盖**，按项生效，持续到被清除（`fields = 0`）或会话关闭。

| 偏移 | 字段 | 类型 | 说明 |
|---|---|---|---|
| 0 | fields | u8 | bit0 覆盖旋转方向，bit1 覆盖分辨率；0 = 清除全部覆盖 |
| 1 | rotation | u8 | 0..3（bit0 置位时有效） |
| 2–3 | width | u16 | 外接分辨率宽（bit1 置位时有效，> 0） |
| 4–5 | height | u16 | 外接分辨率高（bit1 置位时有效，> 0） |
| 6–7 | reserved | u16 | = 0 |

payload 必须恰好 8 字节；`fields` 只能为 0..3；置位字段须满足取值约束。

**仲裁优先级**：`HOST_DISPLAY_OVERRIDE`（B，**强制**） > 面板手动旋转 > `APP_DISPLAY_STATE`（A） > 槽位配置。

- B 有效且覆盖某字段时用 B（覆盖旋转会盖过手动旋转）；
- 否则 A 有效时用 A 的旋转（**不**盖手动旋转；仅在外接屏存在时用 A 的外接分辨率）；
- 都无效则用槽位配置。
- 与光标显示方式无关；是否上报 / 覆盖由客户端自己的开关决定（不发即不生效）。

#### `0x22 POINTER`（设备 → 订阅了 POINTER 的会话，事件）

| 偏移 | 字段 | 类型 | 说明 |
|---|---|---|---|
| 0–3 | x | i32 | 虚拟光标像素坐标（原点左上，范围 0..src_w / 0..src_h） |
| 4–7 | y | i32 | |
| 8 | state | u8 | bit0 可见，bit1 按下 |
| 9 | reserved | u8 | = 0 |
| 10–11 | src_w | u16 | 坐标空间宽（= 当前槽位 `SCREEN.SIZE[0]`） |
| 12–13 | src_h | u16 | 坐标空间高 |

- 仅当光标显示方式为 **0（虚拟光标）** 时产生；坐标语义与虚拟光标相同。
- 推给**所有**订阅了 POINTER 的会话；画不画由客户端自己决定，设备不区分客户端角色。
- 坐标或状态变化时立即推送；可见期间无变化每 1s 重发一次；隐藏后发完最后一帧即停止；新订阅时若已有光标值会收到一份当前状态。

#### `0x23 TOUCH_LOCK`（设备 → 订阅了 TOUCH_LOCK 的会话；也可查询）

设备告诉触摸转发客户端：**是否应独占手机触屏并把触摸转发给设备**。设备只按映射状态（`map_on`）决定锁值，客户端不自行推断。

| 偏移 | 字段 | 类型 | 说明 |
|---|---|---|---|
| 0 | flags | u8 | bit0：1 = lock（独占并转发触摸），0 = unlock（释放触屏）；bit1..7 保留 = 0 |

- 推送时机：订阅后立即推当前值；锁值变化即推；之后每 1s 心跳重发。
- **客户端兜底**：超过 3s 未收到任何 `TOUCH_LOCK` 视为 unlock（防止 UDP 丢包导致手机触屏一直被抢占）。
- **查询**：客户端可发 `0x23 TOUCH_LOCK` 且 `ACK_REQ`（payload 为空）查询，设备回 `status = OK` + 1 字节 flags；payload 非空回 `INVALID_PAYLOAD`。事件形式的 `0x23` 被忽略。
- 语义：unlock 表示客户端应在所有触点抬起后释放触屏独占并停止发送 `INPUT_TOUCH`；lock 表示应在所有触点抬起后独占触屏并开始发送。会话关闭或链路超时视同 unlock。
- 客户端（如触屏转发器）注册触摸事件前应使用 `SUBSCRIBE` 订阅本主题。仅原生 USB / UDP 支持。

### 4.4 视觉（0x30–0x4F）

> 仅原生 USB / UDP 会话承载视觉消息；Lua 侧的完整用法与示例见 [视觉链路](/api/vision-link)。

#### 结果 `0x30..0x32`（视觉客户端 → 设备，通常为事件）

所有结果共用 8 字节头：

| 偏移 | 字段 | 类型 | 说明 |
|---|---|---|---|
| 0–1 | req_id | u16 | 0 = 周期 / 主动结果；非 0 = 回显按需请求的 `req_id` |
| 2 | status | u8 | 0 OK，1 PAUSED，2 BUSY，3 UNAVAILABLE（模型/方案未就绪），4 INVALID_REQUEST |
| 3 | flags | u8 | bit0 结果被截断（超过 payload 上限） |
| 4–5 | age_ms | u16 | 从截图到发出的耗时（毫秒，封顶 65535） |
| 6–7 | count | u16 | 条目数 |

坐标统一为**归一化 u16**：`0..65535` 对应被截取画面（当前方向下）的整幅宽 / 高，`px = round(v × W / 65535)`。分数统一为 `u16 0..1000`（0.1% 粒度）。

| type | 名称 | 条目格式 |
|---|---|---|
| `0x30` | DETECT_RESULT（YOLO） | 12B：`class_id u16, score u16, x1 u16, y1 u16, x2 u16, y2 u16` |
| `0x31` | OCR_RESULT | 变长：`score u16, x1, y1, x2, y2（u16×4）, text_len u16, text（UTF-8）` |
| `0x32` | TEMPLATE_RESULT | 14B：`group_id u16, state u16（0=未匹配）, score u16, x1, y1, x2, y2` |

- 接收方必须校验条目能完整解析，否则整条丢弃（固件对 payload 长度严格校验，不合法回 `INVALID_PAYLOAD`）。
- 按需请求**必须回包**：正常时 status=OK；识别暂停时 status=PAUSED、count=0；方案 / 模型未就绪时 status=UNAVAILABLE。
- 模板结果是全量组快照：未匹配的组 state=0、坐标与分数全 0。
- 设备收到合法结果后交给 Lua `on_vision(kind, data, src)`：`kind = type − 0x30`（0 检测 / 1 OCR / 2 模板），`data` 为完整 payload（含 8 字节头），`src` 为会话编号。设备侧视觉结果缓冲队列满时回 `BUSY`。

#### 控制 `0x40..0x4F`（设备 → 订阅了 VISION_CONTROL 的会话，事件）

| type | 名称 | payload |
|---|---|---|
| `0x40` | VISION_PAUSE | 空。暂停识别：丢帧、不推理、不回传周期结果 |
| `0x41` | VISION_RESUME | 空 |
| `0x42` | OCR_REQUEST | `req_id u16, reserved u16 = 0, TLV…` |
| `0x43` | OCR_CONFIG | `TLV…`（持久化到客户端） |
| `0x44` | TEMPLATE_REQUEST | `req_id u16, reserved u16 = 0, TLV…`（当前无定义 tag） |

TLV：`tag u8 | len u16 | value[len]`，未知 tag 忽略，同 tag 后者覆盖前者，越界则整条丢弃。

| tag | 用于 | value |
|---|---|---|
| `0x01` ROI | OCR_REQUEST | 8 字节：`x1, y1, x2, y2` 归一化 u16 |
| `0x02` WHITELIST | OCR_REQUEST（本次）/ OCR_CONFIG（全局，len=0 清空） | UTF-8 字符集 |

发送目标（Lua `vision_send(type, data[, dst])`）：指定 `dst` 则只发该会话（须已订阅 VISION_CONTROL）；否则发给**最近一次发来视觉结果**的会话（须已订阅）；没有则发给第一个订阅 VISION_CONTROL 的会话；都没有则不发送。

### 4.5 输入（0x50–0x54）

这组命令是额外的模拟输入。所有输入都是**状态快照**：设备按会话记住上一份状态，算出差异后注入，丢一帧不会造成粘键；会话关闭时释放该会话按下的一切。

- `INPUT_MOUSE` / `INPUT_KEYBOARD` / `INPUT_GAMEPAD` 走**与物理设备完全相同的链路**：先过设备上的按键重映射（input_remap），键鼠再进入 MAKCU 拦截层（物理重映射、锁、catch 与事件流全部生效，上位机看到它们与物理输入无差别）、手柄进入映射引擎；不套未激活白名单。
- 鼠标的 `dx / dy / wheel` 是**增量**，每帧只注入一次（重发的请求经去重不会重复注入）。
- 多个会话的按键各自独立计算差异；不同会话按下同一个键时，任一会话抬起即抬起（与物理多设备相同）。
- 这组消息可作事件（无应答）或请求（带 `ACK_REQ` 时返回状态码）；触摸的 DOWN / UP 建议用请求以便丢包重发。

#### `0x50 INPUT_MOUSE`（12 字节）

| 偏移 | 字段 | 类型 | 说明 |
|---|---|---|---|
| 0 | buttons | u8 | 按键绝对状态：bit0 左 / bit1 右 / bit2 中 / bit3 后退 / bit4 前进 |
| 1 | reserved | u8 | 0 |
| 2–3 | wheel | i16 LE | 滚轮增量（正 = 向上） |
| 4–7 | dx | i32 LE | X 增量 |
| 8–11 | dy | i32 LE | Y 增量 |

payload 必须恰好 12 字节；`buttons` 只取低 5 位。

#### `0x51 INPUT_KEYBOARD`（32 字节）

payload 为 256 位 HID usage 位图：bit n = usage n 按下。修饰键即 usage `0xE0..0xE7`；**usage `0x00..0x03`（即首字节低 4 位）必须为 0**，否则回 `INVALID_PAYLOAD`。payload 必须恰好 32 字节。

#### `0x52 INPUT_GAMEPAD`（32 字节）

| 偏移 | 字段 | 类型 | 说明 |
|---|---|---|---|
| 0 | flags | u8 | bit0 六轴有效；bit1..7 = 0 |
| 1 | reserved | u8 | 0 |
| 2–3 | reserved | u16 | 0 |
| 4–5 | ls_x | i16 LE | 左摇杆 X（-32767..32767，左负右正） |
| 6–7 | ls_y | i16 LE | 左摇杆 Y（-32767..32767，上负下正） |
| 8–9 | rs_x | i16 LE | 右摇杆 X |
| 10–11 | rs_y | i16 LE | 右摇杆 Y |
| 12–13 | lt | i16 LE | 左扳机（0..32767） |
| 14–15 | rt | i16 LE | 右扳机（0..32767） |
| 16–19 | buttons | u32 LE | 按键位图（见下表，bit 0..19） |
| 20–21 | gyro_x | i16 LE | 陀螺仪 X（±32767 = ±2000 dps） |
| 22–23 | gyro_y | i16 LE | 陀螺仪 Y |
| 24–25 | gyro_z | i16 LE | 陀螺仪 Z |
| 26–27 | accel_x | i16 LE | 加速度计 X（±32767 = ±4 g，DS5 原生轴序） |
| 28–29 | accel_y | i16 LE | 加速度计 Y |
| 30–31 | accel_z | i16 LE | 加速度计 Z |

payload 必须恰好 32 字节；`flags` bit0 = 0 时忽略六轴字段（不调用运动注入）。

**按键位映射**（与固件内部按钮码一致，共 20 位）：

| bit | 按键码 | 按键 |
|---|---|---|
| 0 | `0x10` | 十字键 上 |
| 1 | `0x11` | 十字键 下 |
| 2 | `0x12` | 十字键 左 |
| 3 | `0x13` | 十字键 右 |
| 4 | `0x0A` | START |
| 5 | `0x09` | SELECT |
| 6 | `0x0B` | LS（左摇杆按下） |
| 7 | `0x0C` | RS（右摇杆按下） |
| 8 | `0x05` | LB / L1 |
| 9 | `0x06` | RB / R1 |
| 10 | `0x0D` | HOME / Guide |
| 11 | `0x0E` | MISC |
| 12 | `0x01` | A / Cross |
| 13 | `0x02` | B / Circle |
| 14 | `0x03` | X / Square |
| 15 | `0x04` | Y / Triangle |
| 16 | `0x07` | LT / L2（数字边沿） |
| 17 | `0x08` | RT / R2（数字边沿） |
| 18 | `0x14` | EXTRA_1 |
| 19 | `0x15` | EXTRA_2 |

**轴语义**：

- **左摇杆** → WASD 轮盘映射（与 WASD 按键不共存），圆形死区判定，幅度控制半径、角度控制方向。
- **右摇杆** → 映射开启时控制视角，映射关闭时移动虚拟鼠标指针；死区、曲线、灵敏度可配。
- **LT / RT** → 暂存模拟值，不做主动映射；RT 在虚拟光标模式下自动转为鼠标左键。
- 按键采用边沿检测：上一帧到当前帧的差分触发 `core_input_gamepad_btn`，与键鼠边沿逻辑一致；若有 Lua 脚本声明了 `on_gamepad_btn`，则 Lua 先拦截。

#### `0x53 INPUT_TOUCH`（12 字节）

| 偏移 | 字段 | 类型 | 说明 |
|---|---|---|---|
| 0 | action | u8 | 1 = DOWN，2 = MOVE，3 = UP |
| 1 | id | u8 | 触点编号 |
| 2 | source_rotation | u8 | 源屏方向 0..3 |
| 3 | reserved | u8 | 0 |
| 4–7 | x | i32 LE | 原生面板坐标（0..0x7FFFFFFE） |
| 8–11 | y | i32 LE | 原生面板坐标（0..0x7FFFFFFE） |

payload 必须恰好 12 字节；`action` 1..3，`source_rotation <= 3`，`x/y` 在 `0..0x7FFFFFFE` 范围内，否则回 `INVALID_PAYLOAD`。

语义（角色判定在固件 core1）：

- 原生坐标 + 源屏方向；设备先按源屏方向还原内容坐标，再按当前配置判定：**按钮映射区**（`key_maps` code `0x100..0x104` 的全部坐标点，半径缺省 0.016×屏宽）> **视角区**（`MOUSE.POS` + `RANGE`，`view_speed >= 1`）> 普通外部触点。按钮走鼠标按键注入；视角位移按 `view_speed` 反演成鼠标计数走鼠标移动注入；其余作为普通外部触点输出。
- 方向变化、配置切换 / 修改、会话关闭会释放输出并抑制在场手指，直到手指抬起。
- UDP 上建议 DOWN / UP 用请求（`ACK_REQ`，同 seq 重发、去重幂等），MOVE 用事件（丢一帧由下一帧覆盖）。方向变化由每帧的 `source_rotation` 体现。
- 客户端（触屏转发器）应订阅 `TOUCH_LOCK` 并据此决定何时开始 / 停止发送（§4.3）；详见 [触屏转发](/api/touch-forwarder)。

#### `0x54 LUA_EVENT`（1..255 字节）

payload 为任意字节（通常 UTF-8 文本），直接触发 Lua `on_custom_event(str)`，**无需 `enable_listen`**。长度必须为 1..255 字节，否则回 `INVALID_PAYLOAD`；超长内容请拆分为多条发送。详见 [Lua 脚本 API](/api/lua-api)。

### 4.6 协议桥（0x60–0x63）

把第三方协议原样封装为子命令。**每个会话有独立的解析状态**（半条命令可以跨帧拼接）；协议引擎状态（锁定、重映射、连点、平滑移动等）全设备共享。各协议的完整命令集与帧格式属于对应第三方协议（MAKCU / Ferrum Legacy / KMBox Net），本文不重复，以上位机及对应官方文档为准。

| type | 名称 | 方向 | payload |
|---|---|---|---|
| `0x60` | MAKCU | 客户端 → 设备 | MAKCU 原始字节（文本 `km.*`、`DE AD` 二进制、`0x50` V2 帧均可，可含多条或半条） |
| `0x61` | MAKCU_EVENT | 设备 → 订阅了 MAKCU_EVENT 的会话 | 异步输出字节（按钮流、回调等），单帧上限 300 字节，超出分块 |
| `0x62` | FERRUM | 客户端 → 设备 | Ferrum Legacy 文本字节 |
| `0x63` | KMBOX | 客户端 → 设备 | 一个 KMBox Net 数据包（与该协议原生 UDP 包结构相同） |

- **应答**：请求（`ACK_REQ`）的应答 body = 处理这批字节期间该协议产生的全部输出（回显、`>>> ` 提示、查询结果；KMBox 的 ACK 包）。不带 `ACK_REQ` 时，同步产生的输出丢弃；异步输出成为 `0x61 MAKCU_EVENT` 推给订阅者。
- **延迟应答**：KMBox 平滑移动 / 贝塞尔移动的应答在移动完成后才发出；同一时间只挂起一个，新路径会立即补发旧路径的应答。
- **桥内的切速命令**（如 `km.baud`、`DE AD A5`、V2 `0xB1`、KMBox 改端口等）**只确认、不生效**：传输速率由 PHLink 的 `SET_BAUD` 管理。
- 协议引擎的锁定 / 重映射 / 调度共享，切换桥接协议或属主会话时会重置解析状态。
- 原生 UART MAKCU / Ferrum 模式与 KMBox Net 的 UDP 监听不受影响，继续为不能运行 PHLink 的机器服务（见 [串口协议](/api/serial-api)）。

---

## 5. Lua 接口

| 接口 | 说明 |
|---|---|
| `on_custom_event(str)` | 由 `0x54 LUA_EVENT`（最大 255 字节）或 WebSocket CMD `0x01`（最大 128 字节）触发；无需 `enable_listen` |
| `on_vision(kind, data, src)` | `0x30..0x32` 视觉结果经设备转交；`kind` = type − 0x30，`data` 为完整 payload（含 8 字节头），`src` 为会话号 |
| `vision_send(type, data[, dst])` | `type` ∈ `0x40..0x4F`；`data` ≤ 256 字节；按 §4.4 的规则选目标会话并推送 |
| 常量 | `VISION_PAUSE=0x40`、`VISION_RESUME=0x41`、`VISION_OCR_REQUEST=0x42`、`VISION_OCR_CONFIG=0x43`、`VISION_TEMPLATE_REQUEST=0x44` |

详见 [Lua 脚本 API](/api/lua-api) 与 [视觉链路](/api/vision-link)。

---

## 6. 最小示例（Python）

```python
import struct

def crc16(data: bytes) -> int:
    """CRC-16/CCITT-FALSE；crc16(b"123456789") == 0x29B1"""
    crc = 0xFFFF
    for b in data:
        crc ^= b << 8
        for _ in range(8):
            if crc & 0x8000:
                crc = ((crc << 1) ^ 0x1021) & 0xFFFF
            else:
                crc = (crc << 1) & 0xFFFF
    return crc

def frame(type_: int, payload: bytes = b"", seq: int = 0, flags: int = 0) -> bytes:
    body = b"PHLK" + struct.pack("<BBBBHH", 2, type_, flags, 0, seq, len(payload)) + payload
    return body + struct.pack("<H", crc16(body))

# HELLO 请求（flags=0x02 ACK_REQ）
name, ver = b"demo", b"1.0"
hello = struct.pack("<IH", 0x12345678, 1024) + bytes([len(name)]) + name + bytes([len(ver)]) + ver
print(frame(0x01, hello, seq=0, flags=0x02).hex())

# PING 请求：应答 body 原样回显
print(frame(0x02, b"ping", seq=1, flags=0x02).hex())
```

完整参考实现与测试向量见固件仓库 `tools/phlink/phlink_ref.py` 与 `tests/phlink_vectors.json`（固件、vPointer、PHBox Link 三端共用同一份向量对账）。
