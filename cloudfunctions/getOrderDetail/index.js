// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

/**
 * 获取单个工单详情
 * @param {string} orderId - 工单ID
 * @param {string} type - 查询类型：client(客户端) / admin(管理端)
 */
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()

  try {
    const { orderId, type = 'client' } = event

    // 参数验证
    if (!orderId) {
      return {
        success: false,
        message: '缺少工单ID'
      }
    }

    // 构建查询条件
    let query = db.collection('orders').doc(orderId)

    // 获取工单数据
    const orderRes = await query.get()

    if (!orderRes.data) {
      return {
        success: false,
        message: '工单不存在'
      }
    }

    const order = orderRes.data

    // 客户端权限验证：只能查看自己的工单
    if (type === 'client' && order._openid !== wxContext.OPENID) {
      return {
        success: false,
        message: '无权限查看此工单'
      }
    }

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

    // 返回格式化后的工单数据
    return {
      success: true,
      order: {
        ...order,
        createTime: formatTime(order.createTime),
        updateTime: formatTime(order.updateTime)
      }
    }

  } catch (err) {
    console.error('getOrderDetail error:', err)
    return {
      success: false,
      message: '获取工单详情失败，请稍后重试'
    }
  }
}