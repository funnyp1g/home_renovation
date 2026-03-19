const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

exports.main = async (event, context) => {
  const { avatarUrl, nickName, phoneNumber, loginCode } = event
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  try {
    // 检查必要参数
    if (!phoneNumber) {
      return {
        success: false,
        message: '手机号不能为空'
      }
    }

    // 查询用户是否已存在
    const userRes = await db.collection('users')
      .where({
        _openid: openid
      })
      .get()

    const userData = {
      _openid: openid,
      avatarUrl: avatarUrl || '',
      nickName: nickName || '',
      phoneNumber: phoneNumber,
      updateTime: db.serverDate()
    }

    let userId

    if (userRes.data.length > 0) {
      // 更新已有用户
      userId = userRes.data[0]._id
      await db.collection('users').doc(userId).update({
        data: userData
      })
    } else {
      // 创建新用户
      userData.createTime = db.serverDate()
      const addRes = await db.collection('users').add({
        data: userData
      })
      userId = addRes._id
    }

    // 更新所有该用户的工单中的用户信息
    await updateOrderUserInfo(openid, userData)

    return {
      success: true,
      userId: userId,
      openid: openid,
      message: '保存用户信息成功'
    }
  } catch (err) {
    console.error('saveUserInfo error:', err)
    return {
      success: false,
      message: '保存用户信息失败: ' + err.message
    }
  }
}

// 更新工单中的用户信息
async function updateOrderUserInfo(openid, userData) {
  try {
    const orders = await db.collection('orders')
      .where({
        _openid: openid
      })
      .get()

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
    console.log(`已更新 ${updatePromises.length} 条工单的用户信息`)
  } catch (err) {
    console.error('更新工单用户信息失败:', err)
  }
}
