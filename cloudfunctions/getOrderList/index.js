// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 格式化时间
const formatTime = (date) => {
  if (!date) return ''
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}`
}

// 主函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()

  try {
    const {
      type = 'client',
      status,
      orderId, // 新增：获取单个订单
      limit = 10,
      offset = 0
    } = event

    // 参数验证
    const validLimit = Math.min(Math.max(1, Number(limit) || 10), 100)
    const validOffset = Math.max(0, Number(offset) || 0)

    // 如果指定了 orderId，获取单个订单
    if (orderId) {
      const orderRes = await db.collection('orders').doc(orderId).get()

      if (!orderRes.data) {
        return {
          success: false,
          message: '订单不存在'
        }
      }

      const order = orderRes.data

      // 客户端权限验证
      if (type === 'client' && order._openid !== wxContext.OPENID) {
        return {
          success: false,
          message: '无权限查看此订单'
        }
      }

      return {
        success: true,
        order: {
          ...order,
          createTime: formatTime(order.createTime),
          updateTime: formatTime(order.updateTime)
        }
      }
    }

    // 构建查询条件
    let queryBuilder = {}

    // 客户端只能查看自己的工单
    if (type === 'client') {
      queryBuilder._openid = wxContext.OPENID
    }

    // 状态筛选
    const validStatuses = ['pending', 'accepted', 'processing', 'completed', 'cancelled']
    if (status && validStatuses.includes(status)) {
      queryBuilder.status = status
    }

    // 获取总数
    const totalRes = await db.collection('orders')
      .where(queryBuilder)
      .count()

    // 分页获取数据（按创建时间倒序）
    const listRes = await db.collection('orders')
      .where(queryBuilder)
      .orderBy('createTime', 'desc')
      .skip(validOffset)
      .limit(validLimit)
      .get()

    // 格式化数据
    const formattedList = listRes.data.map(order => ({
      ...order,
      createTime: formatTime(order.createTime),
      updateTime: formatTime(order.updateTime)
    }))

    return {
      success: true,
      list: formattedList,
      total: totalRes.total,
      hasMore: validOffset + validLimit < totalRes.total
    }

  } catch (err) {
    console.error('getOrderList error:', {
      message: err.message,
      stack: err.stack,
      openid: wxContext.OPENID
    })

    return {
      success: false,
      message: '获取列表失败',
      list: [],
      total: 0,
      hasMore: false
    }
  }
}
