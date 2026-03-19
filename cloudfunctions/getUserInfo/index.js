const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

exports.main = async (event, context) => {
  const { action } = event
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    switch (action) {
      case 'getUserInfo':
        return await getUserInfo(openid)
      case 'decryptPhone':
        return await decryptPhone(event.code)
      default:
        return {
          success: false,
          message: '未知的操作类型'
        }
    }
  } catch (err) {
    console.error('getUserInfo error:', err)
    return {
      success: false,
      message: '获取用户信息失败',
      error: err.message
    }
  }
}

// 获取用户信息
async function getUserInfo(openid) {
  try {
    const userRes = await db.collection('users')
      .where({
        _openid: openid
      })
      .get()

    if (userRes.data.length > 0) {
      return {
        success: true,
        userInfo: userRes.data[0],
        exists: true
      }
    } else {
      return {
        success: true,
        userInfo: null,
        exists: false
      }
    }
  } catch (err) {
    console.error('获取用户信息失败:', err)
    return {
      success: false,
      message: '获取用户信息失败'
    }
  }
}

// 解密手机号
async function decryptPhone(code) {
  try {
    if (!code) {
      return {
        success: false,
        message: '手机号授权码不能为空'
      }
    }

    // 使用微信提供的接口解密手机号
    const res = await cloud.getOpenData({
      list: [code]
    })

    console.log('解密手机号结果:', res)

    if (res.list && res.list[0] && res.list[0].data) {
      const phoneData = JSON.parse(res.list[0].data)
      if (phoneData.phoneNumber) {
        return {
          success: true,
          phoneNumber: phoneData.phoneNumber,
          purePhoneNumber: phoneData.purePhoneNumber,
          countryCode: phoneData.countryCode
        }
      }
    }

    return {
      success: false,
      message: '获取手机号失败，请重试'
    }
  } catch (err) {
    console.error('解密手机号失败:', err)
    return {
      success: false,
      message: '获取手机号失败: ' + err.message
    }
  }
}
