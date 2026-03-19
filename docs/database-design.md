# 数据库设计文档

## 一、数据库集合设计

### 1. 工单集合 (orders)

存储所有装修工单数据。

#### 集合结构

```javascript
{
  _id: "unique_order_id",         // 自动生成的工单 ID
  _openid: "user_openid",         // 用户 openid（云开发自动填充）
  createTime: 1710586800000,      // 创建时间戳

  // 客户信息
  customerName: "张三",           // 客户姓名
  customerPhone: "13800138000",   // 联系电话

  // 装修信息
  decorationType: "新房装修",     // 装修类型
  communityName: "阳光花园",      // 小区名称
  area: 120,                      // 面积（平方米）
  houseType: "三居室",            // 户型
  budget: 15,                     // 预算（万元）
  expectation: "2026-06-01",      // 期望入住时间
  requirements: "现代简约风格，需要全屋定制", // 详细需求

  // 工单状态
  status: "pending",              // pending/accepted/processing/completed/cancelled
  adminNote: "",                  // 管理员备注
  updateTime: 1710586800000       // 最后更新时间戳
}
```

#### 索引设计

```javascript
// 按 openid 查询用户工单
db.orders.createIndex({ _openid: 1, createTime: -1 })

// 管理端按状态查询
db.orders.createIndex({ status: 1, createTime: -1 })

// 按时间查询
db.orders.createIndex({ createTime: -1 })
```

---

## 二、云函数设计

### 1. submitOrder - 提交工单

**功能**：客户提交新的装修工单

**输入参数**：
```javascript
{
  customerName: String,      // 客户姓名
  customerPhone: String,     // 联系电话
  decorationType: String,    // 装修类型
  communityName: String,     // 小区名称
  area: Number,              // 面积
  houseType: String,         // 户型
  budget: Number,            // 预算
  expectation: String,       // 期望入住时间
  requirements: String       // 详细需求
}
```

**返回值**：
```javascript
{
  success: true,
  orderId: "xxx",
  message: "提交成功"
}
```

### 2. getOrderList - 获取工单列表

**功能**：获取工单列表（客户端获取自己的，管理端获取全部）

**输入参数**：
```javascript
{
  type: "client" | "admin",  // 查询类型
  status: String,            // 状态筛选（可选）
  limit: Number,             // 每页数量（默认 10）
  offset: Number             // 偏移量（分页）
}
```

**返回值**：
```javascript
{
  success: true,
  list: [...],
  total: 100
}
```

### 3. updateOrder - 更新工单状态

**功能**：管理员更新工单状态和备注

**输入参数**：
```javascript
{
  orderId: String,           // 工单 ID
  status: String,            // 新状态
  adminNote: String          // 管理员备注
}
```

**返回值**：
```javascript
{
  success: true,
  message: "更新成功"
}
```

---

## 三、权限设计

### 客户端权限
- 只能查看自己的工单
- 只能创建新工单
- 不能修改已提交的工单

### 管理端权限
- 可以查看所有工单
- 可以更新工单状态
- 可以添加备注

---

## 四、状态流转规则

```
初始状态：pending

状态变更：
- pending → accepted (管理员接单)
- accepted → processing (开始处理)
- processing → completed (完成工单)
- 任何状态 → cancelled (取消工单)
```
