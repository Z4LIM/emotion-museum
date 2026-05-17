# 功能实现文档索引

以下目录用于承接当前静态版中“尚未实现或仅部分实现”的功能。每个功能文件夹固定包含：

- `README.md`：实现说明
- `OPTIONS.md`：待细化的交互/UI 多选方案
- `WIREFRAME.md`：文字版页面草图

| 功能 | 路由 | 当前状态 | 类型 | 优先级 | 目录 |
| --- | --- | --- | --- | --- | --- |
| 情绪输入页 | `/` | 部分已实现，待增强 | 现有页面增强 | P0 | [emotion-input](file:///D:/hacherthon/emotion-museum/docs/implementations/emotion-input/README.md) |
| 个人博物馆 | `/museum` | 部分已实现，待增强 | 现有页面增强 | P1 | [personal-museum](file:///D:/hacherthon/emotion-museum/docs/implementations/personal-museum/README.md) |
| 展品详情页 | `/museum/:id` | 部分已实现，待增强 | 现有页面增强 | P0 | [exhibit-detail](file:///D:/hacherthon/emotion-museum/docs/implementations/exhibit-detail/README.md) |
| 数据管理中心 | `/data-center` | 未实现 | 新增页面 | P0 | [data-center](file:///D:/hacherthon/emotion-museum/docs/implementations/data-center/README.md) |
| 成长标记系统 | `/growth` | 未实现 | 新增页面与详情增强 | P1 | [growth-system](file:///D:/hacherthon/emotion-museum/docs/implementations/growth-system/README.md) |
| 情绪盲盒 | `/blindbox` | 未实现 | 新增页面 | P2 | [emotion-blindbox](file:///D:/hacherthon/emotion-museum/docs/implementations/emotion-blindbox/README.md) |
| 情绪天气报告 | `/weather-report` | 未实现 | 新增页面 | P1 | [weather-report](file:///D:/hacherthon/emotion-museum/docs/implementations/weather-report/README.md) |
| 个人设置 | `/settings` | 未实现 | 新增页面 | P1 | [settings](file:///D:/hacherthon/emotion-museum/docs/implementations/settings/README.md) |
| 首次使用引导 | `/onboarding` | 未实现 | 新增页面与路由守卫 | P1 | [onboarding](file:///D:/hacherthon/emotion-museum/docs/implementations/onboarding/README.md) |
| 徽章系统 | `内嵌于 /growth 或 /badge-wall` | 未实现 | 新增规则模块 | P2 | [badge-system](file:///D:/hacherthon/emotion-museum/docs/implementations/badge-system/README.md) |
| 徽章墙 | `/badge-wall` | 未实现 | 新增页面 | P2 | [badge-wall](file:///D:/hacherthon/emotion-museum/docs/implementations/badge-wall/README.md) |
| 情绪花园 | `/garden` | 未实现 | 新增页面 | P3 | [emotion-garden](file:///D:/hacherthon/emotion-museum/docs/implementations/emotion-garden/README.md) |
| 时光信笺 | `/letters` | 未实现 | 新增页面 | P3 | [future-letters](file:///D:/hacherthon/emotion-museum/docs/implementations/future-letters/README.md) |

## 说明

- 现有页面增强类功能会同时说明“当前已具备能力”和“本次补强能力”。
- 新增页面类功能会明确拟新增路由、拟新增组件和拟新增本地状态。
- `OPTIONS.md` 中所有“推荐默认值”都可作为未选择时的默认实现。
- 标注“可组合”的选项允许多选，其余默认按单选理解。
