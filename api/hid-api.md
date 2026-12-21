# 55 AA 控制帧

> 📥 **下载此API文档**：<a href="/api/hid-api.md" download>hid-api.md</a>

`55 AA` 控制帧可直接驱动鼠标、键盘、手柄与 Lua 自定义事件。目前仅 **PIO 口 Device 模式**接受它（HID OUT 与 vendor/WinUSB bulk 共用同一套解析；PIO 口始终同时枚举这两个接口）。

> 串口已不再接受 `55 AA` 帧（网页串口工具的对应功能暂不可用）；触屏转发器已改为 PHLink v2 的 `INPUT_TOUCH`（见 [触屏转发](/api/touch-forwarder)），不再使用 `55 AA` 或 TCP 6532；PC 上位机请使用 PHBox Link（串口 PHLink 模式，见 [串口协议](/api/serial-api)）。

---

## 命令帧格式

```
[0x55][0xAA][LEN][CMD][PAYLOAD ...]
```

| 字段 | 字节 | 含义 |
|------|------|------|
| Header | 2 | 固定 `0x55 0xAA`，不符则丢弃整帧 |
| LEN | 1 | 其后字节数 = `1`(CMD) + payload 长度，故 **payload 长度 = LEN − 1** |
| CMD | 1 | 命令码（见下表） |
| PAYLOAD | LEN−1 | 命令数据 |

- 整帧长度 = `3 + LEN`，单帧上限 64B（LEN ≤ 61，payload ≤ 60）。
- 多字节字段统一**小端 (LE)**，与 HID 报告 / RP2350 原生字节序一致，可直接 `memcpy`。
- 校验：header 错 / LEN 越界 / payload 被截断 → 丢弃，不上报。

---

## 命令一览

| CMD | 名称 | 说明 |
|-----|------|------|
| `0xFE` | 鼠标报文 | 标准 8B HID 鼠标报告 |
| `0xFD` | 键盘报文 | 标准 8B HID 键盘报告 |
| `0xFC` | core_input 调度 | 直接调用映射引擎接口 |
| `0xFB` | vmouse 状态输出 | 虚拟鼠标状态写入并随 PHLink `POINTER` 推送 |
| `0xFA` | 自定义事件 | 发送文本字符串到 Lua `on_custom_event(str)` |
| `0xF8` | DS5 裸报文直通 | DualSense 原始输入报文（裁尾）注入映射引擎 |

> 原顶层 `0xFF` 直接触屏输出以及 `0xFC` 子命令 `0xF7`（转发器状态订阅）/ `0xF8`（原生触摸）已随旧触摸转发协议删除；触摸转发统一走 PHLink `INPUT_TOUCH`。

---

## CMD 0xFE — 鼠标报文

payload 8 字节，标准 `mouse_report_x8`。复用 HID 鼠标解析：按键边沿 → `core_input_mouse_button`；x/y/wheel → `core_input_mouse_move`。

```
55 AA 09 FE [report_id:u8] [buttons:u8] [x:i16 LE] [y:i16 LE] [wheel:i8] [reserved:u8]
```

| 偏移 | 字段 | 类型 | 说明 |
|------|------|------|------|
| 0 | report_id | u8 | 填 0 |
| 1 | buttons | u8 | bit0 左 / bit1 右 / bit2 中 / bit3 前进 / bit4 后退 |
| 2–3 | x | i16 LE | X 位移 |
| 4–5 | y | i16 LE | Y 位移 |
| 6 | wheel | i8 | 滚轮 |
| 7 | reserved | u8 | 0 |

---

## CMD 0xFD — 键盘报文

payload 8 字节，标准 `keyboard_report_x8`。复用 HID 键盘解析：修饰键边沿与普通键按下/释放统一走 `core_input_keyboard`（修饰键为 0xE0-0xE7 标准 HID 键码）。

```
55 AA 09 FD [modifiers:u8] [reserved:u8] [keys[6]:u8×6]
```

| 偏移 | 字段 | 类型 | 说明 |
|------|------|------|------|
| 0 | modifiers | u8 | bit0 LCtrl … bit7 RGUI |
| 1 | reserved | u8 | 0 |
| 2–7 | keys[6] | u8×6 | 当前按下的键码 |

---

## CMD 0xFC — core_input 调度

payload[0] = subcmd，之后为对应参数。

| subcmd | 调用函数 | payload（subcmd 之后） | LEN |
|--------|----------|------------------------|-----|
| `0xFF` | `core_input_mouse_move` | dx:i32 + dy:i32 + wheel:i32 (12B) | 14 (`0x0E`) |
| `0xFE` | `core_input_mouse_button` | button:u8 + down:u8 (2B) | 4 |
| `0xFC` | `core_input_keyboard` | keycode:u8 + down:u8 (2B) | 4 |
| `0xFB` | `core_input_orientation` | orientation:u8 (1B) | 3 |
| `0xF9` | `core_input_gamepad_abs` / `core_input_gamepad_btn` | ls_x:i16 + ls_y:i16 + rs_x:i16 + rs_y:i16 + lt:i16 + rt:i16 + buttons:u32 (16B) | 18 (`0x12`) |
| `0xF6` | 统一手柄报文 v2（含六轴）：`core_input_gamepad_abs` / `core_input_gamepad_motion` / `core_input_gamepad_btn` | 同 `0xF9` 的 16B + gyro_x/y/z、accel_x/y/z（i16×6 LE，共 28B） | 30 (`0x1E`) |

> `down` 字段：0 = 释放，非 0 = 按下。

---

## CMD 0xFB — vmouse 状态输出

payload 9 字节，`vmouse_t` 内存二进制。写入设备的光标位置/显示/按下状态，并经 PHLink v2 的 `POINTER` 推送给订阅了 POINTER 的会话（仅在光标显示方式为「虚拟光标（0）」时推送）；不做触摸转换。原 TCP vmouse 通道与 UDP cursor 已删除。

```
55 AA 0A FB [x:i32 LE] [y:i32 LE] [state:u8]
```

| 偏移 | 字段 | 类型 | 说明 |
|------|------|------|------|
| 0–3 | x | i32 LE | 光标 X（屏幕像素坐标） |
| 4–7 | y | i32 LE | 光标 Y |
| 8 | state | u8 | bit0=show / bit1=down |

> 上位机 `struct.pack("<iiB", x, y, state)`。LEN = 1(CMD) + 9 = 10 (`0x0A`)。

---

## CMD 0xFC 子命令 0xF9 — 手柄报文

payload 16 字节。将上位机采集的标准手柄状态注入映射引擎，直接调用 `core_input_gamepad_abs` + `core_input_gamepad_btn`。

```
55 AA 12 FC F9 [ls_x:i16 LE] [ls_y:i16 LE] [rs_x:i16 LE] [rs_y:i16 LE] [lt:i16 LE] [rt:i16 LE] [buttons:u32 LE]
```

| 偏移 | 字段 | 类型 | 说明 |
|------|------|------|------|
| 0–1 | ls_x | i16 LE | 左摇杆 X 轴（-32767..32767，左负右正）|
| 2–3 | ls_y | i16 LE | 左摇杆 Y 轴（-32767..32767，上负下正）|
| 4–5 | rs_x | i16 LE | 右摇杆 X 轴 |
| 6–7 | rs_y | i16 LE | 右摇杆 Y 轴 |
| 8–9 | lt | i16 LE | 左扳机（0..32767，模拟值）|
| 10–11 | rt | i16 LE | 右扳机（0..32767，模拟值）|
| 12–15 | buttons | u32 LE | 按键 bitmap（20 个按键，bit 位含义见下方映射表）|

摇杆值范围对应 int16 满量程，由 Web 端 Gamepad API 的 `axes[i]`（-1..+1）缩放得到。

**摇杆映射行为**：

- **左摇杆** → WASD 轮盘映射（与 WASD 按键不共存）。圆形死区判定（默认 6.25%），摇杆推力的幅度与角度决定屏幕上轮盘触点的位置。幅度控制半径（推到底=疾跑距离），方向精确跟随。
- **右摇杆** → 映射开启时控制视角移动（极坐标曲线+积分）；映射关闭时移动虚拟鼠标指针。支持可配置的死区、曲线和灵敏度。
- **LT/RT** → 当前版本暂存值，不做主动映射。RT 在 vmouse 模式下有特殊行为（自动转为鼠标左键）。

**按键 bitmap 位映射**（与固件 `pio_gamepad_btn_map` 一致，共 20 位）：

| bit（十进制位号） | 按键码（十六进制） | 按键名 |
|-----|--------|--------|
| 0 | `0x10` | 十字键 上 |
| 1 | `0x11` | 十字键 下 |
| 2 | `0x12` | 十字键 左 |
| 3 | `0x13` | 十字键 右 |
| 4 | `0x0A` | START |
| 5 | `0x09` | SELECT |
| 6 | `0x0B` | LS（左摇杆按下）|
| 7 | `0x0C` | RS（右摇杆按下）|
| 8 | `0x05` | LB / L1 |
| 9 | `0x06` | RB / R1 |
| 10 | `0x0D` | HOME / Guide |
| 11 | `0x0E` | MISC |
| 12 | `0x01` | A / Cross |
| 13 | `0x02` | B / Circle |
| 14 | `0x03` | X / Square |
| 15 | `0x04` | Y / Triangle |
| 16 | `0x07` | LT / L2（数字边沿）|
| 17 | `0x08` | RT / R2（数字边沿）|
| 18 | `0x14` | EXTRA_1 |
| 19 | `0x15` | EXTRA_2 |

> 按键采用边沿检测：上一帧到当前帧的差分触发 `core_input_gamepad_btn`，与键盘/鼠标边沿逻辑一致。由映射引擎处理按键→映射查询；若有 Lua 脚本声明了 `on_gamepad_btn`，则 Lua 先拦截。

## CMD 0xFC 子命令 0xF6 — 统一手柄报文 v2（含六轴）

payload 28 字节：前 16 字节与 `0xF9` 完全相同，后接六轴 12 字节（各 i16 LE）。在注入摇杆/扳机/按键的同时调用 `core_input_gamepad_motion`，用于转发带六轴的手柄输入。

```
55 AA 1E FC F6 [ls_x:2] [ls_y:2] [rs_x:2] [rs_y:2] [lt:2] [rt:2] [buttons:4] [gyro:2×3] [accel:2×3]
```

| 偏移 | 字段 | 类型 | 说明 |
|------|------|------|------|
| 0–15 | 基础字段 | — | 与 `0xF9` 相同（6×i16 摇杆/扳机 + buttons u32） |
| 16–21 | gyro_x / gyro_y / gyro_z | i16 LE×3 | 陀螺仪角速度，±32767 = ±2000 dps |
| 22–27 | accel_x / accel_y / accel_z | i16 LE×3 | 加速度计，±32767 = ±4 g（DS5 原生轴序） |

> LEN = 1(CMD) + 1(subcmd) + 28(payload) = 30 (`0x1E`)。PHLink v2 的 `INPUT_GAMEPAD (0x52)` 与它共用同一张按键位映射表。

---

**手柄参数配置**（持久化存储）：

手柄的摇杆死区、曲线、灵敏度等参数可通过 HTTP API 配置。**「预览」只写设备内存、
立即生效；「保存」才写入 flash** —— 反复试参数不会磨损 flash，也不会因为写 flash
冻结总线而打断 USB：

| 接口 | 方法 | 说明 |
|------|------|------|
| `/gamepad/params` | GET | 返回当前**生效**参数 blob（130 字节，`application/octet-stream`；旧固件为 122 字节，新固件仍可读入）|
| `/gamepad/params` | POST | 上传参数 blob 即时生效 **并持久化**（＝保存）|
| `/gamepad/preview` | POST | 上传参数 blob **只写内存**即时生效，不碰 flash（＝预览）|
| `/gamepad/exit` | POST | 放弃预览：从 flash 重读覆盖内存并重新应用（**不写 flash**）；随后 GET `/gamepad/params` 即得到恢复后的值 |
| `/gamepad/reset` | POST | 恢复默认参数并删除持久化 key |

> 开机、保存、恢复默认、放弃预览之后，"生效值"与 flash 内容一致；只有预览期间两者不同。
> 预览**不跨重启**，也不跨弹窗重新打开（面板打开时会先 `/gamepad/exit` 拉回 flash 值）。
>
> **面板上的「预览 / 放弃 / 保存」管整张弹窗**：它们会同时作用于 `gamepad_args` 与
> `gyro_cal` 两个存储项（各走各自的端点）。`/gamepad/exit` 自身**只碰手柄参数**——
> 它内部会重置视角/鼠标的积分累加器，但与陀螺仪校准和遥测流没有任何关系。

默认参数：左/右摇杆死区 6.25%，回报率 500Hz，视角灵敏度 X/Y 各 1.0（在响应曲线之后做整体缩放），鼠标灵敏度 1.0，曲线为空。详细参数格式见固件源码 `gamepad_args.h`。

**陀螺仪校准**（设备级，不跟槽位走）：

三轴零偏 / 死区 / 静止阈值 / 自动校准，见 [映射配置 → 陀螺仪校准](/api/mapper-config#陀螺仪校准)。HTTP 接口：

| 接口 | 方法 | 说明 |
|------|------|------|
| `/gyro/cal` | GET | 返回校准 blob（24 字节，`application/octet-stream`）|
| `/gyro/cal` | POST | 上传 blob 即时生效 **并持久化**（＝保存）|
| `/gyro/cal/preview` | POST | 上传 blob **只写运行期内存**即时生效，不碰 flash（＝预览）|
| `/gyro/cal/exit` | POST | 放弃预览：从 flash 重读覆盖运行期值（**不写 flash**）；随后 GET `/gyro/cal` 即得到恢复后的值 |
| `/gyro/cal` | GET | 返回**生效值**（预览中＝预览值，否则＝flash 值）|
| `/gyro/cal/reset` | POST | 恢复默认参数并删除持久化 key |
| `/gyro/cal/start` | POST | 开始手动校准（立即返回，结果经 WebSocket 回读）|
| `/gyro/cal/cancel` | POST | 取消进行中的校准 |
| `/gyro/cal/monitor` | POST | body `"0"` / `"1"` 开关实时遥测流（不持久化）。面板的判据是「分组展开 **且** 窗口在前台」，设备不会自己开或关它 |
| `/gyro/cal/params` | POST | body `[flags u8][still_thr u16 LE]`，只改运行期参数（自动校准开关 + 静止阈值），不写 flash |
| `/gyro/cal/state` | GET | 返回 32 字节运行期快照 |

`GET /gyro/cal/state` 与 WebSocket 遥测帧同布局（见 [WebSocket API → 陀螺仪遥测](/api/ws-api#陀螺仪遥测帧-0x02)），字段顺序：`flags(1) cal_state(1) cal_progress(1) 保留(1) raw[3]i16 pp[3]u16 bias[3]i16 dead[3]u16 still_threshold u16 保留 u16`。其中 `pp[3]` 是三轴**抖动幅度**（1 秒窗口内最大值减最小值；恒定零偏在此值里被抵消）。

---

## CMD 0xFA — 自定义事件

发送文本字符串到 Lua，触发 `on_custom_event(str)`。payload 为 UTF-8 文本，**最大 60 字节**（受 64B 单帧限制，帧头占 4B）。

```
55 AA LEN FA [text: UTF-8 string]
```

| 偏移 | 字段 | 类型 | 说明 |
|------|------|------|------|
| 0–(N−1) | text | u8×N | UTF-8 字符串，LEN = 1 + N，N ≤ 60 |

收到后直接调用 `lua_binder_on_custom_event(text)`，无需 `enable_listen`。

配合 `on_custom_event` + `string.match` 解码参数可实现任意复杂逻辑，配合 `print()` 可经 WebSocket 向主机回传结果。

```lua
function on_custom_event(str)
    -- 示例：接收 "click 500 800" 并点击对应坐标
    local x, y = string.match(str, "^click (%d+) (%d+)$")
    if x and y then
        local id = touch_down(tonumber(x), tonumber(y))
        touch_up(id)
        print("clicked at " .. x .. "," .. y)  -- 回传到 WebSocket 日志
        return true
    end
    return false
end
```

> 字符串超过 60 字节会被截断。长指令建议拆分为多条简短指令，或用协程 + `tick` 构成序列。

---

## CMD 0xF8 — DS5 裸报文直通

payload 40 字节。将 DualSense（DS5）HID 输入报文的**前 40 字节**原样转发给设备，固件补零还原成完整 64B 报文后走与 USB-A 主机口实体手柄完全相同的解析链（hidkit `ds5_parse` → `core_input_gamepad_abs/btn/motion`），摇杆/按键/陀螺仪/加速度计全部进映射引擎，语义与插在 USB-A 主机口的 DS5 一致。

```
55 AA 29 F8 [body 0..39 of dualsense_input_report]
```

| 偏移 | 字段 | 类型 | 说明 |
|------|------|------|------|
| 0–3 | ls_x/ls_y/rs_x/rs_y | u8×4 | 摇杆，中值 128 |
| 4–5 | lt/rt | u8×2 | 模拟扳机，0..255 |
| 6 | seq_number | u8 | 报文序号（可用于丢帧检测） |
| 7–10 | buttons | u32 LE | 按键位域（DS5 原生布局，bit0–3 为十字键枚举） |
| 11–14 | reserved | 4 | 原样转发（占位不裁） |
| 15–20 | gyro_x/y/z | i16 LE×3 | 陀螺仪，±32767 = ±2000 dps |
| 21–26 | accel_x/y/z | i16 LE×3 | 加速度计，±32767 = ±4 g |
| 27–30 | sensor_timestamp | u32 LE | 传感器时间戳 |
| 31 | reserved | 1 | 原样转发 |
| 32–39 | touch_point ×2 | 4B×2 | 触摸板触点（保留，后续适配） |

**裁切规则**：只裁尾部。DS5 USB 输入报文 64B（含 Report ID `0x01`），偏移 40 起的 `reserved3[12] + status + reserved4[10]` 共 23 字节为保留段，裁掉后 40B 载荷 + 4B 帧头 = 44B，恰在 64B 单帧限制内。偏移 0–39 的字节（含中间保留占位）必须原样转发，不做重排/压缩。

**蓝牙报文**：DS5 蓝牙输入报文为 78B（Report ID `0x31`），布局与 USB 相同但整体后移 1 字节；同样取 body 0–39 转发即可。

**断连约定**：**全零 payload（40 字节全 0）= 上位机断开**。真 DS5 报文里摇杆中值恒为 0x80，全零 body 物理上不会出现。固件收到后释放该通道的手柄状态（按住的键补发松开、摇杆/陀螺仪归零）。上位机正常断开时应主动补发一帧全零；未补发（如页面崩溃）则固件侧最后状态残留。

---

## 上位机工具

浏览器端的 **[WebHID 控制工具](/webhid/index.html)** 可通过串口连接设备，可视化构造上述命令并发送，同时查看设备日志与响应，无需安装软件。

> 工具为纯前端页面，所有数据在浏览器本地处理，不会上传到任何服务器。
