// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 主函数
exports.main = async (event, context) => {
  const { openid } = event

  if (!openid) {
    return { isAdmin: false }
  }

  try {
    // 查询 admins 集合中是否存在该 openid
    const res = await db.collection('admins')
      .where({
        openid: openid,
        status: 'active'
      })
      .limit(1)
      .get()

    return {
      isAdmin: res.data.length > 0
    }
  } catch (err) {
    console.error('checkAdmin error:', err)
    return { isAdmin: false }
  }
}