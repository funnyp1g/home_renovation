// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

/**
 * 获取工单统计数据
 * 返回各状态的工单数量
 */
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()

  try {
    // 定义主要状态（不含已取消）
    const statuses = ['pending', 'accepted', 'cancelled']

    // 并行获取各状态的统计数据
    const countPromises = statuses.map(async (status) => {
      const res = await db.collection('orders')
        .where({
          status: status
        })
        .count()
      return { status, count: res.total }
    })

    // 获取总数（不含已取消）
    const totalPromise = db.collection('orders')
      .where({
        status: _.neq('cancelled')
      })
      .count()

    // 等待所有查询完成
    const [statusCounts, totalRes] = await Promise.all([
      Promise.all(countPromises),
      totalPromise
    ])

    // 构建统计结果
    const stats = {
      total: totalRes.total,
      pending: 0,
      accepted: 0,
      cancelled: 0
    }

    // 填充各状态数量
    statusCounts.forEach(item => {
      stats[item.status] = item.count
    })

    return {
      success: true,
      stats
    }

  } catch (err) {
    console.error('getStats error:', err)
    return {
      success: false,
      message: '获取统计数据失败',
      stats: {
        total: 0,
        pending: 0,
        accepted: 0,
        cancelled: 0
      }
    }
  }
}