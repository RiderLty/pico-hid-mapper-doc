# 视觉链路

> 📥 **下载此API文档**：<a href="/api/vision-link.md" download>vision-link.md</a>

vPointer App 完成 YOLO / OCR / 模板匹配识别后，把结果发给板子；板子把完整结果交给 Lua 的 `on_vision(kind, data, src)`。Lua 需要控制识别（暂停、按需识别一次等）时调用 `vision_send(type, data[, dst])`。

- 传输：App 与板子之间走统一链路协议 **PHLink v2**——USB 直连（「参数配置 → 光标 → WinUSB 接口（PHLink）」，默认开启，开启时优先）或 USB 网卡上的 UDP 6540，两条通道格式完全相同，App 自动选择。完整帧格式与消息定义见 [PHLink 协议](/api/phlink)。
- 前提：板端固件与 vPointer 都是支持 PHLink v2 的版本（旧版 vPointer 无法与新固件通信，需同时升级）。
- 所有多字节字段都是**小端**；`data` 是**二进制字符串**，必须用 `string.unpack` 按字节解析，不能当文本。

## on_vision(kind, data, src)

| 参数 | 说明 |
|---|---|
| `kind` | `0` = 检测（YOLO），`1` = OCR，`2` = 模板匹配 |
| `data` | 完整结果（8 字节结果头 + 条目），最大 1024 字节（USB/UDP PHLink 会话上限；超长时截断并置 `flags` bit0） |
| `src` | 发来结果的连接编号（同时连了多台设备时可区分来源；一般忽略） |

广播入口，无需 `enable_listen`，无拦截语义。板端只保留最新未读结果（Lua 处理慢时旧结果被丢弃，不堆积延迟）。

### 结果头（所有 kind 共用，8 字节）

```lua
local req_id, status, flags, age_ms, count = string.unpack("<I2BBI2I2", data)
```

| 字段 | 类型 | 说明 |
|---|---|---|
| `req_id` | u16 | `0` = 周期/主动结果；非 0 = 回显你按需请求时给的 `req_id` |
| `status` | u8 | `0` 正常，`1` 识别已暂停，`2` 忙，`3` 方案/模型未就绪，`4` 请求无效 |
| `flags` | u8 | bit0 = 结果过多被截断 |
| `age_ms` | u16 | 从截图到发出的耗时（毫秒） |
| `count` | u16 | 条目数 |

条目从第 9 字节开始。**坐标**统一为 `0..65535` 归一化（对应整幅画面宽/高，当前方向），换算像素：`px = math.floor(v * 屏幕宽 / 65535 + 0.5)`。**分数**统一为 `0..1000`（千分比，`score / 10` 即百分比）。条目不完整时整条结果应丢弃。

### kind 0：检测（YOLO）

每条 12 字节：

```lua
local class_id, score, x1, y1, x2, y2 = string.unpack("<I2I2I2I2I2I2", data, pos)
pos = pos + 12
```

`x1,y1` 为检测框左上角，`x2,y2` 为右下角。

### kind 1：OCR

每条变长（App 内置 PP-OCRv4，按阅读顺序）：

```lua
local score, x1, y1, x2, y2, text_len = string.unpack("<I2I2I2I2I2I2", data, pos)
local text = string.sub(data, pos + 12, pos + 11 + text_len)   -- UTF-8
pos = pos + 12 + text_len
```

### kind 2：模板匹配

每组 14 字节，**全量快照**（每次都包含所有检测组）：

```lua
local group_id, state, score, x1, y1, x2, y2 = string.unpack("<I2I2I2I2I2I2I2", data, pos)
pos = pos + 14
```

`state = 0` 表示该组未匹配（此时分数与坐标全为 0）；非 0 为工作台里配置的「状态值」。

## vision_send(type, data[, dst])

向 App 发一条视觉控制，返回 `true` 表示已入队；没有连着的视觉 App 或队列满时返回 `false`（非阻塞）。`data` ≤ 256 字节，可省略。`dst` 省略时发给**最近发来结果的那台**。

| 常量 | 值 | `data` | 作用 |
|---|---|---|---|
| `VISION_PAUSE` | 0x40 | 空 | 暂停识别（不推理、不回传周期结果） |
| `VISION_RESUME` | 0x41 | 空 | 恢复识别 |
| `VISION_OCR_REQUEST` | 0x42 | `req_id u16, 0 u16, TLV…` | OCR 按需识别一次 |
| `VISION_OCR_CONFIG` | 0x43 | `TLV…` | 修改 OCR 全局配置（App 端保存） |
| `VISION_TEMPLATE_REQUEST` | 0x44 | `req_id u16, 0 u16` | 模板匹配按需识别一次 |

- 按需请求**一定会回包**（结果带回你的 `req_id`；暂停期间回 `status = 1`、`count = 0`）。`req_id` 用非 0 值。
- 旧版数字指令 `0x01`~`0x06`（如 `0x02` 暂停、`0x04` OCR）已废弃：传入会返回 `false`，日志会提示一次改用 `VISION_*` 常量。
- TLV 格式：`tag u8 | len u16 | value`，即 `string.pack("<BI2", tag, #value) .. value`。未知 tag 忽略；同一 tag 出现多次时后者覆盖前者；长度越界时整条消息丢弃。

| tag | 用于 | value |
|---|---|---|
| `0x01` ROI | OCR_REQUEST | 8 字节：`x1, y1, x2, y2`（u16，0..65535 归一化） |
| `0x02` 白名单 | OCR_REQUEST（仅本次）/ OCR_CONFIG（全局，空串 = 清空） | UTF-8 字符集 |

> `VISION_TEMPLATE_REQUEST` 当前没有定义 TLV tag，只带 `req_id` 与保留字段；`VISION_OCR_CONFIG` 中 `len = 0` 的白名单表示清空全局白名单。

## 示例

```lua
local SW, SH = 1920, 1080
function init() SW, SH = get_screen_size() end

function on_vision(kind, data, src)
    if kind ~= 0 or #data < 8 then return end
    local _, status, _, _, count = string.unpack("<I2BBI2I2", data)
    if status ~= 0 or #data < 8 + count * 12 then return end
    local pos = 9
    for i = 1, count do
        local id, score, x1, y1, x2, y2 = string.unpack("<I2I2I2I2I2I2", data, pos)
        pos = pos + 12
        local cx = math.floor((x1 + x2) / 2 * SW / 65535 + 0.5)
        local cy = math.floor((y1 + y2) / 2 * SH / 65535 + 0.5)
        -- 用 cx, cy 做点什么；不要每帧 print
    end
end

local seq = 0
local function ocr_digits_top_half()
    seq = seq % 65535 + 1
    local roi = string.pack("<I2I2I2I2", 0, 0, 65535, 32767)
    local data = string.pack("<I2I2", seq, 0)
        .. string.pack("<BI2", 0x01, #roi) .. roi
        .. string.pack("<BI2", 0x02, 10) .. "0123456789"
    return vision_send(VISION_OCR_REQUEST, data)
end
```

> `on_vision` 触发频率：YOLO 按推理帧率（常见 60–120 次/秒），OCR 按扫描间隔或按需，模板匹配按画面变化或按需。回调内必须尽快返回：不要每帧 `print`、不要在 `tick()` 里轮询；需要限频时用 `get_now_us()`。
