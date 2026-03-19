const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

/**
 * 微信官方登录流程
 * 文档: https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/login.html
 *
 * 登录流程:
 * 1. 小程序端调用 wx.login() 获取 code
 * 2. 小程序将 code 发送到云函数
 * 3. 云函数通过 cloud.getWXContext() 获取 openid（云开发自动完成 code2Session）
 * 4. 云函数生成自定义登录态返回给小程序
 * 5. 小程序保存登录态
 */
exports.main = async (event, context) => {
  const { userInfo, phoneNumber } = event

  try {
    // 云开发环境自动获取 openid，无需手动调用 code2Session
    // 文档: https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/login.html
    const wxContext = cloud.getWXContext()
    const openid = wxContext.OPENID
    const appid = wxContext.APPID

    if (!openid) {
      return {
        success: false,
        message: '获取用户标识失败，请重试'
      }
    }

    // 生成自定义登录态（session token）
    const sessionToken = generateSessionToken(openid)

    // 查询用户是否已存在
    const userRes = await db.collection('users')
      .where({ _openid: openid })
      .limit(1)
      .get()

    let userId
    let isNewUser = false
    let userData

    // 构建用户数据
    const avatarUrl = userInfo?.avatarUrl || ''
    const nickName = userInfo?.nickName || ''
    const phone = phoneNumber || ''

    if (userRes.data.length > 0) {
      // 更新已有用户
      userId = userRes.data[0]._id
      const existingUser = userRes.data[0]

      userData = {
        _openid: openid,
        sessionToken: sessionToken,
        // 优先使用新传入的信息，否则保留已有信息
        avatarUrl: avatarUrl || existingUser.avatarUrl || '',
        nickName: nickName || existingUser.nickName || '',
        phoneNumber: phone || existingUser.phoneNumber || '',
        updateTime: db.serverDate()
      }

      await db.collection('users').doc(userId).update({
        data: userData
      })
    } else {
      // 创建新用户
      isNewUser = true
      userData = {
        _openid: openid,
        appid: appid,
        sessionToken: sessionToken,
        avatarUrl: avatarUrl,
        nickName: nickName,
        phoneNumber: phone,
        createTime: db.serverDate(),
        updateTime: db.serverDate()
      }

      const addRes = await db.collection('users').add({
        data: userData
      })
      userId = addRes._id
    }

    // 如果有手机号，同步更新用户相关工单
    if (phone) {
      await updateOrderUserInfo(openid, {
        avatarUrl: userData.avatarUrl,
        nickName: userData.nickName,
        phoneNumber: phone
      })
    }

    return {
      success: true,
      userId: userId,
      openid: openid,
      sessionToken: sessionToken,
      isNewUser: isNewUser,
      userInfo: {
        avatarUrl: userData.avatarUrl,
        nickName: userData.nickName,
        phoneNumber: userData.phoneNumber
      },
      message: '登录成功'
    }

  } catch (err) {
    console.error('登录失败:', err)
    return {
      success: false,
      message: '登录失败: ' + err.message
    }
  }
}

/**
 * 生成 Session Token
 * 用于标识用户登录态，可在服务器端验证
 */
function generateSessionToken(openid) {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 10)
  return `sess_${openid.substring(0, 16)}_${timestamp}_${random}`
}

/**
 * 同步更新工单中的用户信息
 */
async function updateOrderUserInfo(openid, userData) {
  try {
    const orders = await db.collection('orders')
      .where({ _openid: openid })
      .get()

    if (orders.data.length === 0) return

    const updatePromises = orders.data.map(order => {
      return db.collection('orders').doc(order._id).update({
        data: {
          userAvatar: userData.avatarUrl,
          userName: userData.nickName,
          userPhone: userData.phoneNumber,
          updateTime: db.serverDate()
        }
      })
    })

    await Promise.all(updatePromises)
    console.log(`已同步更新 ${updatePromises.length} 条工单的用户信息`)
  } catch (err) {
    console.error('更新工单用户信息失败:', err)
  }
}