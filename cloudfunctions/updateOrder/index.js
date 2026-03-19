// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 允许的状态流转
const ALLOWED_TRANSITIONS = {
  'pending': ['accepted', 'cancelled'],
  'accepted': ['cancelled'],
  'cancelled': []
}

// 状态名称映射
const STATUS_NAMES = {
  'pending': '待接单',
  'accepted': '已接单',
  'cancelled': '已取消'
}

// 数据清洗
const sanitizeInput = (str, maxLength = 500) => {
  if (!str) return ''
  return String(str)
    .replace(/[<>\"\'\\]/g, '')
    .substring(0, maxLength)
    .trim()
}

// 发送订阅消息（可选）
const sendNotification = async (openid, orderData) => {
  try {
    const result = await cloud.openapi.subscribeMessage.send({
      touser: openid,
      templateId: 'your_template_id', // 需要配置订阅消息模板
      data: {
        thing1: { value: orderData.customerName },
        thing2: { value: STATUS_NAMES[orderData.status] || orderData.status },
        thing3: { value: orderData.communityName || '未知小区' }
      }
    })
    console.log('Notification sent:', result)
  } catch (err) {
    console.error('Notification send failed:', err)
    // 通知失败不影响主流程
  }
}

// 记录操作日志
const logOperation = async (orderId, operation, oldStatus, newStatus, operatorId, note) => {
  try {
    await db.collection('orderLogs').add({
      data: {
        orderId,
        operation,
        oldStatus,
        newStatus,
        operatorId,
        note,
        createTime: db.serverDate()
      }
    })
  } catch (err) {
    console.error('Log operation failed:', err)
  }
}

// 验证管理员权限
const checkAdminPermission = async (openid) => {
  try {
    const adminRes = await db.collection('admins').where({
      openid: openid,
      status: 'active'
    }).get()

    return adminRes.data.length > 0
  } catch (err) {
    console.error('Admin check failed:', err)
    return false
  }
}

// 主函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    const {
      orderId,
      status,
      adminNote,
      type = 'client' // client 或 admin
    } = event

    // 验证必填字段
    if (!orderId) {
      return {
        success: false,
        message: '缺少工单 ID'
      }
    }

    if (!status) {
      return {
        success: false,
        message: '缺少状态'
      }
    }

    // 验证状态是否合法
    const validStatuses = ['pending', 'accepted', 'cancelled']
    if (!validStatuses.includes(status)) {
      return {
        success: false,
        message: '无效的状态值'
      }
    }

    // 管理端需要验证权限
    if (type === 'admin') {
      const isAdmin = await checkAdminPermission(openid)
      if (!isAdmin) {
        return {
          success: false,
          message: '无管理员权限'
        }
      }
    }

    // 获取当前工单
    const orderRes = await db.collection('orders').doc(orderId).get()

    if (!orderRes.data) {
      return {
        success: false,
        message: '工单不存在'
      }
    }

    const currentOrder = orderRes.data
    const currentStatus = currentOrder.status

    // 客户端权限验证：只能操作自己的工单
    if (type === 'client' && currentOrder._openid !== openid) {
      return {
        success: false,
        message: '无权限操作此工单'
      }
    }

    // 验证状态流转是否合法
    const allowedNextStatuses = ALLOWED_TRANSITIONS[currentStatus]

    if (!allowedNextStatuses.includes(status)) {
      return {
        success: false,
        message: `当前状态「${STATUS_NAMES[currentStatus]}」不能转换到「${STATUS_NAMES[status]}」`
      }
    }

    // 构建更新数据
    const updateData = {
      status: status,
      updateTime: db.serverDate()
    }

    // 处理管理员备注
    if (adminNote !== undefined) {
      updateData.adminNote = sanitizeInput(adminNote, 500)
    }

    // 更新工单
    await db.collection('orders').doc(orderId).update({
      data: updateData
    })

    // 记录操作日志
    await logOperation(orderId, 'status_update', currentStatus, status, openid, adminNote)

    // 发送通知（仅当状态变化且是管理端操作时）
    if (type === 'admin' && currentStatus !== status) {
      await sendNotification(currentOrder._openid, {
        ...currentOrder,
        status: status
      })
    }

    // 记录成功日志
    console.log('updateOrder success:', {
      orderId,
      oldStatus: currentStatus,
      newStatus: status,
      operator: openid,
      type
    })

    return {
      success: true,
      message: '更新成功'
    }

  } catch (err) {
    console.error('updateOrder error:', {
      message: err.message,
      stack: err.stack,
      orderId: event.orderId
    })

    return {
      success: false,
      message: '更新失败，请稍后重试'
    }
  }
}
