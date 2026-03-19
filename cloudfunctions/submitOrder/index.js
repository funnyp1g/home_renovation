// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

// 数据清洗和转义
const sanitizeInput = (str, maxLength = 100) => {
  if (!str) return ''
  // 移除危险字符，限制长度
  return String(str)
    .replace(/[<>\"\'\\]/g, '') // 移除潜在危险字符
    .substring(0, maxLength)
    .trim()
}

// 验证手机号格式
const isValidPhone = (phone) => {
  return /^1[3-9]\d{9}$/.test(phone)
}

// 请求频率限制（基于内存的简单实现）
const requestCache = new Map()
const RATE_LIMIT_WINDOW = 60000 // 1分钟
const RATE_LIMIT_MAX = 5 // 每分钟最多5次

const checkRateLimit = (openid) => {
  const now = Date.now()
  const key = openid
  const record = requestCache.get(key)

  if (!record || now - record.startTime > RATE_LIMIT_WINDOW) {
    requestCache.set(key, { count: 1, startTime: now })
    return true
  }

  if (record.count >= RATE_LIMIT_MAX) {
    return false
  }

  record.count++
  return true
}

// 主函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  // 请求频率限制检查
  if (!checkRateLimit(openid)) {
    return {
      success: false,
      message: '请求过于频繁，请稍后再试'
    }
  }

  try {
    // 验证必填字段
    const requiredFields = ['customerName', 'customerPhone', 'decorationType', 'communityName', 'area']
    for (const field of requiredFields) {
      if (!event[field]) {
        return {
          success: false,
          message: `缺少必填字段：${field}`
        }
      }
    }

    // 验证手机号格式
    if (!isValidPhone(event.customerPhone)) {
      return {
        success: false,
        message: '请输入正确的手机号码'
      }
    }

    // 验证面积
    const area = Number(event.area)
    if (isNaN(area) || area <= 0 || area > 10000) {
      return {
        success: false,
        message: '请输入有效的房屋面积'
      }
    }

    // 数据清洗
    const customerName = sanitizeInput(event.customerName, 50)
    const customerPhone = sanitizeInput(event.customerPhone, 11)
    const decorationType = sanitizeInput(event.decorationType, 50)
    const communityName = sanitizeInput(event.communityName, 100)
    const houseType = sanitizeInput(event.houseType, 50)
    const expectation = sanitizeInput(event.expectation, 20)
    const requirements = sanitizeInput(event.requirements, 500)

    // 获取用户信息（从已登录用户中获取）
    const userRes = await db.collection('users')
      .where({ _openid: openid })
      .get()
    const userInfo = userRes.data.length > 0 ? userRes.data[0] : {}

    // 创建工单数据
    const orderData = {
      _openid: openid,
      createTime: db.serverDate(),
      customerName,
      customerPhone,
      decorationType,
      communityName,
      area,
      houseType,
      budget: event.budget ? Number(event.budget) : 0,
      expectation,
      requirements,
      status: 'pending',
      adminNote: '',
      updateTime: db.serverDate(),
      // 用户信息（从登录信息中获取）
      userAvatar: userInfo.avatarUrl || '',
      userName: userInfo.nickName || '',
      userPhone: userInfo.phoneNumber || '',
      // 添加来源信息
      source: 'miniprogram',
      clientIp: wxContext.CLIENTIP || ''
    }

    // 插入数据库
    const res = await db.collection('orders').add({
      data: orderData
    })

    // 记录成功日志
    console.log('submitOrder success:', {
      orderId: res._id,
      openid,
      customerName,
      communityName
    })

    return {
      success: true,
      orderId: res._id,
      message: '提交成功'
    }

  } catch (err) {
    // 增强错误日志
    console.error('submitOrder error:', {
      message: err.message,
      stack: err.stack,
      openid,
      event: JSON.stringify(event).substring(0, 500)
    })

    return {
      success: false,
      message: '提交失败，请稍后重试',
      errorId: Date.now().toString(36) // 错误追踪ID
    }
  }
}
