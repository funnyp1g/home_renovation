# UI 设计规范

## 一、设计风格

**风格定位**：轻奢极简、专业高端

采用黑白金配色方案，传达高端、专业、可信赖的品牌形象，适合装修行业的服务定位。

---

## 二、配色方案

### 主色调

| 颜色名称 | 色值 | 用途 |
|---------|------|------|
| 主色 - 近黑 | #171717 | 品牌色、导航栏、标题文字 |
| 次要色 - 深灰 | #404040 | 次要文字、辅助内容 |
| CTA/强调 - 金色 | #D4AF37 | 主按钮、重点强调、高亮状态 |
| 背景 - 白色 | #FFFFFF | 卡片背景、内容区域 |
| 背景 - 浅灰 | #F8F8F8 | 页面背景 |

### 辅助色

| 颜色名称 | 色值 | 用途 |
|---------|------|------|
| 辅助色 - 绿色 | #27AE60 | 成功、完成状态 |
| 辅助色 - 金色 | #D4AF37 | 待处理状态（改为金色） |
| 辅助色 - 红色 | #E74C3C | 错误、取消状态 |
| 辅助色 - 灰色 | #999999 | 禁用、提示状态 |

### 中性色

| 颜色名称 | 色值 | 用途 |
|---------|------|------|
| 标题文字 | #171717 | 主要标题、重要内容 |
| 正文文字 | #666666 | 正文内容 |
| 辅助文字 | #999999 | 次要信息、提示 |
| 边框颜色 | #E5E5E5 | 分割线、边框 |
| 背景色 | #F8F8F8 | 页面背景 |
| 卡片背景 | #FFFFFF | 卡片、列表项背景 |

---

## 三、字体规范

### 字体大小

| 级别 | 大小 | 用途 |
|-----|------|------|
| 超大标题 | 44rpx | 页面主标题（如首页 Banner） |
| 大标题 | 32-36rpx | 模块标题 |
| 正文 | 28rpx | 主要内容 |
| 辅助文字 | 24rpx | 提示、说明 |

### 字体颜色

```css
/* 字体大小变量 */
--font-xs: 24rpx;
--font-sm: 28rpx;
--font-md: 32rpx;
--font-lg: 36rpx;
--font-xl: 40rpx;

/* 字体颜色变量 */
--text-primary: #171717;
--text-secondary: #666666;
--text-hint: #999999;
```

---

## 四、间距规范

### 常用间距

| 名称 | 大小 | 用途 |
|-----|------|------|
| xs | 8rpx | 微小间距 |
| sm | 16rpx | 小间距 |
| md | 24rpx | 中等间距 |
| lg | 32rpx | 大间距 |
| xl | 40rpx | 超大间距 |

---

## 五、组件样式

### 按钮

```css
/* 主按钮 - 金色 */
.btn-primary {
  background-color: #D4AF37;
  color: #FFFFFF;
  border-radius: 12rpx;
  height: 96rpx;
  font-size: 32rpx;
  font-weight: 600;
}

/* 次要按钮 - 黑色边框 */
.btn-secondary {
  background-color: #FFFFFF;
  color: #171717;
  border: 2rpx solid #171717;
  border-radius: 12rpx;
  height: 96rpx;
  font-size: 32rpx;
  font-weight: 600;
}

/* 幽灵按钮 */
.btn-ghost {
  background-color: transparent;
  color: #171717;
  border: 1rpx solid #E5E5E5;
  border-radius: 12rpx;
  height: 88rpx;
  font-size: 32rpx;
}

/* 小按钮 */
.btn-small {
  height: 64rpx;
  font-size: 28rpx;
  padding: 0 24rpx;
}
```

### 输入框

```css
.input-field {
  background-color: #FFFFFF;
  border: 1rpx solid #E5E5E5;
  border-radius: 8rpx;
  height: 88rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
}

.input-field:focus {
  border-color: #171717;
  box-shadow: 0 0 0 3rpx rgba(23, 23, 23, 0.1);
}
```

### 卡片

```css
.card {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;
  border: 1rpx solid #E5E5E5;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}
```

### 工单状态标签

```css
/* 待处理 - 金色（轻奢风格） */
.status-pending {
  background-color: #FFF9E6;
  color: #D4AF37;
  border: 1rpx solid rgba(212, 175, 55, 0.3);
}

/* 已接单 - 深灰 */
.status-accepted {
  background-color: #F5F5F5;
  color: #171717;
  border: 1rpx solid #E5E5E5;
}

/* 处理中 - 绿色 */
.status-processing {
  background-color: #F0F7F1;
  color: #27AE60;
  border: 1rpx solid rgba(39, 174, 96, 0.3);
}

/* 已完成 - 深绿 */
.status-completed {
  background-color: #E8F5E9;
  color: #27AE60;
  border: 1rpx solid rgba(39, 174, 96, 0.3);
}

/* 已取消 - 红色 */
.status-cancelled {
  background-color: #FFEBEE;
  color: #E74C3C;
  border: 1rpx solid rgba(231, 76, 60, 0.3);
}
```

---

## 六、页面布局

### 通用页面结构

```
┌─────────────────────────┐
│  导航栏 (44px) #171717   │
├─────────────────────────┤
│                         │
│      内容区域            │
│      (可滚动)            │
│      #F8F8F8            │
│                         │
├─────────────────────────┤
│      底部操作栏          │
│      (可选)              │
└─────────────────────────┘
```

### Banner 区域（首页）

```
┌─────────────────────────┐
│                         │
│    #171717 → #2D2D2D    │
│                         │
│      装修工单管理         │
│   专业装修服务，让您省心省力 │
│         ───（金色装饰线）   │
│                         │
└─────────────────────────┘
```

### 列表项布局

```
┌─────────────────────────────────┐
│  标题 (加粗, #171717)            │
│  副标题 (#999999)                │
│  ─────────────────────────────  │
│  详细信息                        │
│                   [状态标签]      │
└─────────────────────────────────┘
```

---

## 七、图标规范

- **禁止使用 Emoji 作为图标**（遵循设计系统反模式）
- 使用简洁的文字或留白代替图标
- 如需图标，使用微信小程序内置图标或自定义 SVG 图标
- 图标尺寸：48rpx × 48rpx（常规）、32rpx × 32rpx（小）
- 图标颜色与文字颜色保持一致或使用主色调

---

## 八、动效规范

- 页面切换：系统默认
- 按钮点击：缩放 0.98，透明度 0.9
- 过渡时间：200ms ease
- 加载动画：旋转加载器
- 成功提示：对勾动画

---

## 九、设计原则

1. **极简主义**：去除不必要的装饰，保留核心功能
2. **对比强烈**：黑与白的对比，金色点缀
3. **留白充足**：让内容呼吸，提升阅读体验
4. **一致性**：全应用保持统一的视觉语言
5. **无障碍**：确保文字对比度符合 WCAG 标准
