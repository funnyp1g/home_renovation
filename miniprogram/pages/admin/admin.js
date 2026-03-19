// pages/admin/admin.js
const app = getApp()
const PAGE_SIZE = 10

Page({
  data: {
    orderList: [],
    statusFilter: '',
    hasMore: true,
    loading: false,
    offset: 0,
    // 统计数据
    stats: {
      total: 0,
      pending: 0,
      accepted: 0
    },
    // 状态映射
    statusMap: {
      'pending': '待接单',
      'accepted': '已接单',
      'cancelled': '已取消'
    },
    // 状态颜色
    statusColors: {
      'pending': '#F59E0B',
      'accepted': '#10B981',
      'cancelled': '#94A3B8'
    }
  },

  onLoad: function (options) {
    this.loadOrderList()
    this.loadStats()
  },

  onShow: function () {
    // 检查登录状态
    app.checkLoginStatus()
    this.refreshList()
    this.loadStats()
  },

  onPullDownRefresh: function () {
    this.refreshList()
    this.loadStats()
  },

  onReachBottom: function () {
    if (!this.data.loading && this.data.hasMore) {
      this.loadOrderList()
    }
  },

  refreshList: function () {
    this.setData({
      orderList: [],
      offset: 0,
      hasMore: true
    }, () => {
      this.loadOrderList()
    })
  },

  onFilterTap: function (e) {
    const status = e.currentTarget.dataset.status
    this.setData({
      statusFilter: status,
      orderList: [],
      offset: 0,
      hasMore: true
    }, () => {
      this.loadOrderList()
    })
  },

  // 加载工单列表
  loadOrderList: async function () {
    if (this.data.loading) return

    this.setData({ loading: true })

    try {
      const res = await wx.cloud.callFunction({
        name: 'getOrderList',
        data: {
          type: 'admin',
          status: this.data.statusFilter || undefined,
          limit: PAGE_SIZE,
          offset: this.data.offset
        }
      })

      if (res.result.success) {
        const newList = res.result.list.map(item => ({
          ...item,
          createTime: this.formatTime(item.createTime)
        }))

        this.setData({
          orderList: [...this.data.orderList, ...newList],
          offset: this.data.offset + newList.length,
          hasMore: res.result.hasMore || newList.length === PAGE_SIZE
        })
      } else {
        wx.showToast({ title: res.result.message || '加载失败', icon: 'none' })
      }
    } catch (err) {
      console.error('loadOrderList error:', err)
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
    } finally {
      this.setData({ loading: false })
      wx.stopPullDownRefresh()
    }
  },

  // 使用新的 getStats 云函数获取统计数据
  loadStats: async function () {
    try {
      const res = await wx.cloud.callFunction({
        name: 'getStats'
      })

      if (res.result.success) {
        this.setData({
          stats: res.result.stats
        })
      } else {
        console.error('loadStats failed:', res.result.message)
      }
    } catch (err) {
      console.error('loadStats error:', err)
    }
  },

  // 一键拨打电话
  makeCall: function (e) {
    const phone = e.currentTarget.dataset.phone
    if (!phone) {
      wx.showToast({ title: '电话号码无效', icon: 'none' })
      return
    }

    wx.makePhoneCall({
      phoneNumber: phone,
      fail: () => {
        wx.showToast({ title: '拨号失败', icon: 'none' })
      }
    })
  },

  onOrderTap: function (e) {
    const order = e.currentTarget.dataset.order
    wx.navigateTo({
      url: `/pages/admin/detail/detail?orderId=${order._id}`
    })
  },

  formatTime: function (timestamp) {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hour = String(date.getHours()).padStart(2, '0')
    const minute = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hour}:${minute}`
  }
})
