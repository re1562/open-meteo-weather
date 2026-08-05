# 天气之境 · 沉浸式单城市天气

基于 **React 18 + TypeScript + Vite + Zustand + ECharts** 构建的单城市沉浸式天气数据可视化页面。以「数据即景观」为核心理念，将温度、风速、降雨、湿度等指标转化为具有环境感的动态可视化组件，而非传统的图标 + 数字卡片堆叠。

数据源：**[Open-Meteo](https://open-meteo.com/)** 免费真实数据（无需 API Key）。

## 核心特性

| 模块 | 说明 |
|------|------|
| 环境背景 | 全屏渐变 + Canvas 粒子动效（雨滴/雪花/星光/流星/云流/风线/沙尘），按天气与昼夜自动切换，800ms 交叉淡入淡出 |
| 天气景观 | 太阳光芒呼吸 / 月牙辉光 / 云层视差漂移 / 雨幕斜线 / 暴雨闪电 / 雾带 |
| 温度色温 | 温度 <12°C 冷蓝、>26°C 暖橙的底部径向染色，随温度平滑过渡 |
| 命令面板搜索 | `⌘K` / `Ctrl+K` 唤起，支持中文/英文/拼音，防抖 300ms，↑↓ 导航 + Enter 确认，五态交互 |
| 时间轴河流图 ⭐ | ECharts 四层融合（温度渐变面积曲线 + 降雨柱 + 风速平滑带 + 湿度雾层），游标可拖动，实时联动详情面板，双击回到现在 |
| 微可视化指标 | 风速粒子线 / 旋转罗盘 / 水滴液位 / 湿度呼吸圆环 / UV 色阶条 / 能见度模糊条 / 气压 24h 迷你折线 |
| 数据策略 | localStorage 缓存 30 分钟，断网回退缓存 + Toast 提示，`visibilitychange` 静默刷新，手动刷新按钮 |
| 单位切换 | ℃/℉ 切换，全局换算（温度/风速/降水/能见度/气压），持久化记忆 |

## 快速开始

```bash
npm install     # 安装依赖
npm run dev     # 启动开发服务器 → http://localhost:5173
```

生产构建与预览：

```bash
npm run build    # 类型检查 + 打包至 dist/
npm run preview  # 本地预览构建产物
```

> 首次打开默认展示北京天气；切换过的城市与单位会保存在 localStorage，下次自动恢复。

## 技术栈

- **框架**：React 18 + TypeScript（strict）
- **构建**：Vite 8
- **状态管理**：Zustand（含持久化、缓存、Toast）
- **图表**：ECharts 6（按需注册，`echarts/core` 模块化引入）
- **样式**：原生 CSS（CSS Variables + 媒体查询响应式）
- **数据源**：Open-Meteo（Geocoding API + Forecast API，WMO 天气码映射）

## 项目结构

```
src/
├── App.tsx                          # 页面装配、⌘K 快捷键、visibilitychange 刷新
├── main.tsx                         # 入口
├── index.css                        # 全局样式（含全部组件样式）
├── types.ts                         # 领域类型（City / CurrentWeather / HourlyPoint / Condition…）
├── store/
│   └── weatherStore.ts              # Zustand store：城市/天气/搜索/游标/单位/Toast
├── services/
│   ├── openMeteo.ts                 # 城市搜索 + 48h 预报接口封装与映射
│   └── cache.ts                     # localStorage 缓存（TTL 30min）
├── hooks/
│   ├── useCountUp.ts                # 温度数字滚动动画
│   ├── useLocalClock.ts             # 城市当地时间（每分钟级刷新）
│   └── usePrefersReducedMotion.ts   # 无障碍动效开关
├── utils/
│   ├── gradients.ts                 # 天气×昼夜渐变色板、温度色温染色
│   ├── wmo.ts                       # WMO 天气码 → Condition 枚举
│   ├── weather.ts                   # 天气短语、风向文本
│   ├── units.ts                     # 公制/英制换算与格式化
│   ├── time.ts                      # Intl 时区格式化（城市当地时区）
│   └── device.ts                    # 硬件并发度粒子预算、动效检测
├── lib/
│   └── echarts.ts                   # ECharts 按需注册（Line/Custom + Grid/Tooltip）
└── components/
    ├── AmbientBackground/
    │   ├── AmbientBackground.tsx    # 背景装配：渐变层 + 景观 + 粒子 + 染色/颗粒/暗角
    │   ├── WeatherScape.tsx         # 日月/云层/雨幕/闪电/雾带
    │   └── ParticleField.tsx        # Canvas 粒子系统（雨/雪/星/流星/风/沙尘）
    ├── HeaderBar.tsx                # 城市名 + 当地时间 + ⌘K 触发器
    ├── SearchPalette.tsx            # 命令面板搜索
    ├── NowPanel.tsx                 # 大字号当前读数（countUp 动画）
    ├── TimelineRiver/
    │   ├── TimelineRiver.tsx        # 时间轴河流图 + 可拖动游标（60fps）
    │   └── chartOption.ts           # ECharts 四层系列与 Tooltip
    ├── DetailGrid/
    │   ├── DetailGrid.tsx           # 指标网格（5/3/2 响应式）
    │   └── cells.tsx                # 7 种微可视化
    ├── Footer.tsx                   # 数据来源 / 更新时间 / 刷新 / 单位切换
    └── Toast.tsx                    # 全局提示
```

## 数据接口

搜索城市（Open-Meteo Geocoding）：

```
GET https://geocoding-api.open-meteo.com/v1/search?name={keyword}&count=8&language=zh&format=json
```

天气详情（Open-Meteo Forecast，`forecast_days=3` 取未来 48h）：

```
GET https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&timezone=Asia/Shanghai&forecast_days=3&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,precipitation_probability,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,uv_index,visibility,is_day&current=...&daily=sunrise,sunset
```

Open-Meteo 返回的 WMO 天气码在 `src/utils/wmo.ts` 中映射为：`clear / cloudy / overcast / rain / heavy-rain / snow / fog / wind / sandstorm`。

## 交互指南

- **拖动时间轴游标**：`NowPanel` 与 `DetailGrid` 实时切换为对应时刻数据
- **双击时间轴**：游标回到当前真实时刻（`现在`）
- **悬停时间轴**：显示 Tooltip（时间 / 温度 / 降雨概率 / 风速 / 湿度）
- **`⌘K` / `Ctrl+K`**：唤起城市搜索，支持键盘导航
- **Footer**：数据来源、更新时间、强制刷新、℃/℉ 切换

## 响应式与无障碍

- 断点：375px（2 列） / 768px（3 列） / 1280px（5 列）
- 全部时间按城市当地时区展示（`Intl.DateTimeFormat`）
- 支持 `prefers-reduced-motion`：关闭粒子动画、CSS 动效、闪电定时器
- 粒子数量按 `navigator.hardwareConcurrency` 自适应（40–160）

## 数据缓存与异常处理

| 场景 | 处理方式 |
|------|---------|
| 首次加载 | 请求 48h 数据并缓存 30 分钟 |
| 切换城市 | 优先读缓存，失效则请求，期间骨架屏 |
| 页面重新可见 | 缓存过期则后台静默刷新 |
| 断网 | Toast 提示 + 展示上次缓存数据 |
| 搜索无结果 | 空状态提示 |
| 数据字段缺失 | 对应指标显示 `--`，微可视化隐藏 |
