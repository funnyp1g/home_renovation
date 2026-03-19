# 微信小程序装修工单管理系统

## 一、项目背景

### 需求概述
开发一个微信小程序，实现客户提交装修需求工单，管理端接收和处理工单。

### 用户角色
- **客户**：提交装修工单，查看工单状态
- **管理员**：接收工单，处理工单，更新状态

---

## 二、功能列表

### 客户端功能

| 功能模块 | 页面 | 功能描述 |
|---------|------|---------|
| 首页 | pages/index | 服务介绍、功能入口、联系我们 |
| 提交工单 | pages/submit | 填写装修需求表单 |
| 我的订单 | pages/order-list | 查看已提交工单及状态 |

### 管理端功能

| 功能模块 | 页面 | 功能描述 |
|---------|------|---------|
| 工单列表 | pages/admin/list | 查看所有工单，支持筛选 |
| 工单详情 | pages/admin/detail | 查看工单详情，更新状态 |

---

## 三、数据字段定义

### 工单数据模型 (Order)

```javascript
{
  _id: String,              // 工单 ID（自动生成）
  _openid: String,          // 用户 openid（云开发自动填充）
  createTime: Number,       // 创建时间戳

  // 用户信息
  customerName: String,     // 客户姓名
  customerPhone: String,    // 联系电话

  // 装修信息
  decorationType: String,   // 装修类型：新房装修/旧房改造/局部改造/其他
  communityName: String,    // 小区名称
  area: Number,             // 面积（平方米）
  houseType: String,        // 户型：一居室/两居室/三居室/其他
  budget: Number,           // 预算（万元）
  expectation: String,      // 期望入住时间
  requirements: String,     // 详细需求描述

  // 工单状态
  status: String,           // 状态：pending/accepted/processing/completed/cancelled
  adminNote: String,        // 管理员备注
  updateTime: Number        // 最后更新时间戳
}
```

### 装修类型选项
- 新房装修
- 旧房改造
- 局部改造
- 精装房改造
- 其他

### 工单状态流转

```
pending (待处理)
   ↓
accepted (已接单)
   ↓
processing (处理中)
   ↓
completed (已完成)

任何状态 → cancelled (已取消)
```

---

## 四、页面结构和导航流程

### 客户端导航

```
首页 (tabBar)
├── 提交工单（按钮跳转）
└── 我的订单（tabBar）

提交工单页
└── 提交成功 → 我的订单

我的订单 (tabBar)
└── 订单详情
```

### 管理端导航

```
管理端入口（独立页面）
├── 工单列表
└── 工单详情
```

---

## 五、API 接口

### 云函数列表

| 云函数名称 | 功能描述 | 调用方 |
|-----------|---------|--------|
| submitOrder | 提交工单 | 客户端 |
| getOrderList | 获取工单列表 | 客户端/管理端 |
| updateOrder | 更新工单状态 | 管理端 |

---

## 六、技术栈

- **前端框架**：微信小程序原生开发
- **后端服务**：微信云开发（云函数）
- **数据库**：微信云数据库（MongoDB）
- **部署方式**：微信云开发一站式部署
