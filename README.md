# 虞美居 - 微信小程序装修工单管理系统

一个基于微信云开发的一站式装修工单管理解决方案，帮助装修公司高效管理客户工单。

## 功能特点

### 客户端
- **用户登录**：支持头像、昵称、手机号注册登录
- **提交工单**：客户可以方便地提交装修需求，包含完整的表单验证
- **订单管理**：查看已提交工单的状态和处理进度
- **订单详情**：查看工单详细信息，支持取消工单
- **服务展示**：展示装修服务类型和公司介绍

### 管理端
- **工单列表**：查看所有客户提交的工单
- **数据统计**：工单状态统计（待处理、已接单、已取消）
- **工单处理**：接单、取消等状态更新
- **一键拨号**：直接联系客户
- **备注功能**：为工单添加管理员备注

## 技术栈

- **前端框架**：微信小程序原生开发
- **后端服务**：微信云开发（云函数）
- **数据库**：微信云数据库（MongoDB）
- **部署方式**：微信云开发一站式部署

## 项目结构

```
home-renovation/
├── cloudfunctions/           # 云函数目录
│   ├── submitOrder/         # 提交工单云函数
│   ├── getOrderList/        # 获取工单列表云函数
│   ├── getOrderDetail/      # 获取工单详情云函数
│   ├── updateOrder/         # 更新工单状态云函数
│   ├── getStats/            # 获取统计数据云函数
│   ├── login/               # 用户登录云函数
│   └── checkAdmin/          # 检查管理员权限云函数
├── miniprogram/             # 小程序前端目录
│   ├── pages/              # 页面目录
│   │   ├── index/          # 首页（含登录弹窗）
│   │   ├── submit/         # 提交工单页
│   │   ├── order-list/     # 订单列表页
│   │   ├── order-detail/   # 订单详情页
│   │   └── admin/          # 管理端页面
│   │       ├── admin.js    # 管理端列表
│   │       └── detail/     # 管理端详情页
│   ├── styles/             # 样式文件
│   ├── images/             # 图片资源
│   ├── app.js              # 小程序入口
│   ├── app.json            # 小程序配置
│   └── app.wxss            # 全局样式
├── docs/                    # 文档目录
│   ├── product-requirements.md  # 产品需求文档
│   ├── product-design.md        # 产品设计文档
│   ├── ui-design.md             # UI 设计规范
│   ├── database-design.md       # 数据库设计
│   ├── deployment-guide.md      # 部署指南
│   ├── test-checklist.md        # 测试清单
│   ├── test-report.md           # 测试报告
│   └── promotion-plan.md        # 推广方案
└── README.md                # 项目说明
```

## 快速开始

### 1. 环境准备

- 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
- 注册微信小程序账号
- 开通微信云开发服务

### 2. 导入项目

1. 打开微信开发者工具
2. 选择「导入项目」
3. 选择项目目录 `home-renovation/miniprogram`
4. 填入你的 AppID

### 3. 配置云开发

1. 打开 `miniprogram/app.js` 文件
2. 将 `env: 'your-env-id'` 修改为你的云环境 ID
3. 在微信开发者工具中点击「云开发」按钮
4. 创建云环境（如果还没有）
5. 在云开发控制台创建数据库集合 `orders`

**获取云环境 ID 的方法：**
- 点击微信开发者工具工具栏的「云开发」按钮
- 在控制台顶部可以看到环境 ID（如：`your-env-id-xxxx`）
- 复制该 ID 并替换 `app.js` 中的 `your-env-id`

### 4. 上传云函数

1. 在微信开发者工具中展开 `cloudfunctions` 目录
2. 右键点击每个云函数文件夹
3. 选择「上传并部署：云端安装依赖」
4. 等待上传完成

### 5. 配置数据库权限

在云开发控制台设置 `orders` 集合的权限：
- 用户创建：仅创建者可读写
- 管理员：所有人可读（或通过自定义安全规则）

### 6. 预览和调试

1. 点击微信开发者工具的「预览」按钮
2. 使用微信开发者工具的手机预览功能
3. 在真机上测试功能

## 核心功能说明

### 工单状态流转

```
pending (待接单)
   ↓
accepted (已接单)
   ↓
cancelled (已取消) - 可从任何状态取消
```

### 云函数说明

| 云函数 | 功能 | 调用参数 |
|--------|------|----------|
| login | 用户登录 | userInfo（头像、昵称）, phoneNumber |
| submitOrder | 提交工单 | customerName, customerPhone, decorationType, communityName, area, houseType, budget, expectation, requirements |
| getOrderList | 获取工单列表 | type: 'client'\|'admin', status, limit, offset |
| getOrderDetail | 获取工单详情 | orderId, type: 'client'\|'admin' |
| updateOrder | 更新工单状态 | orderId, status, adminNote, type: 'client'\|'admin' |
| getStats | 获取统计数据 | 无参数 |
| checkAdmin | 检查管理员权限 | openid |

### 数据模型

**用户表 (users)**：
- `_openid`: 用户 openid
- `nickName`: 昵称
- `avatarUrl`: 头像
- `phoneNumber`: 手机号
- `sessionToken`: 登录态令牌

**工单表 (orders)**：
- `_openid`: 用户 openid（云开发自动填充）
- `createTime`: 创建时间
- `customerName`: 客户姓名
- `customerPhone`: 联系电话
- `decorationType`: 装修类型
- `communityName`: 小区名称
- `area`: 房屋面积
- `houseType`: 户型
- `budget`: 预算
- `expectation`: 期望入住时间
- `requirements`: 需求描述
- `status`: 工单状态
- `adminNote`: 管理员备注
- `updateTime`: 更新时间
- `userAvatar`, `userName`, `userPhone`: 用户信息快照

**管理员表 (admins)**：
- `openid`: 管理员 openid
- `status`: 状态（active）

## 定制指南

### 修改联系方式

编辑 `miniprogram/pages/index/index.wxml` 中的联系方式信息。

### 修改配色方案

编辑 `miniprogram/styles/index.wxss` 中的 CSS 变量：
```css
--color-primary: #171717;  /* 主色调 - 近黑色 */
--color-cta: #D4AF37;      /* 强调色 - 金色 */
--color-bg: #F8F8F8;       /* 背景色 - 浅灰 */
```

当前采用**轻奢极简**风格配色：
- 主色：`#171717` (近黑)
- 背景：`#FFFFFF` (纯白)
- CTA/强调：`#D4AF37` (金色)
- 文字：`#171717` (深灰/黑)
- 边框：`#E5E5E5` (浅灰)

### 添加新功能

1. 在 `miniprogram/pages/` 创建新页面
2. 在 `cloudfunctions/` 创建新云函数
3. 更新 `app.json` 中的页面配置

## 常见问题

### Q: 云函数调用失败？
A: 检查云函数是否上传成功，环境 ID 是否正确。

### Q: 数据库操作失败？
A: 检查数据库权限设置，确保集合名称正确。

### Q: 真机预览无法访问？
A: 确保已在微信公众平台配置服务器域名（云开发无需配置）。

## 部署上线

### 提交审核

1. 在微信开发者工具中点击「上传」
2. 填写版本号和备注
3. 登录微信公众平台
4. 提交代码审核

### 发布上线

1. 审核通过后，在公众平台点击「发布」
2. 用户即可搜索到你的小程序

## 后续优化建议

- [x] 添加用户登录/注册功能
- [ ] 添加图片上传功能（量房照片、设计图等）
- [ ] 添加消息通知功能（工单状态变更通知）
- [ ] 添加工单评价功能
- [ ] 添加数据导出功能
- [ ] 添加多管理员支持
- [ ] 添加工单分配功能
- [ ] 添加数据分析和报表功能

## License

MIT License

## 技术支持

如有问题或建议，欢迎提交 Issue。
