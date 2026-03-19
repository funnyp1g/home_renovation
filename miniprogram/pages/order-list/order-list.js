// pages/order-list/order-list.js
const app = getApp()
const PAGE_SIZE = 10

Page({
  data: {
    orderList: [],
    statusFilter: '',
    hasMore: true,
    loading: false,
    refreshing: false,
    initialLoading: true,
    offset: 0,
    statusMap: {
      'pending': '待接单',
      'accepted': '已接单',
      'cancelled': '已取消'
    },
    // 状态颜色
    statusColors: {
      'pending': '#FF5A5F',
      'accepted': '#2563EB',
      'cancelled': '#94A3B8'
    },
    // 骨架屏数据
    skeletonCount: 3
  },

  onLoad: function (options) {
    this.loadOrderList()
  },

  onShow: function () {
    // 检查登录状态，未登录则跳转到首页
    const isLoggedIn = app.checkLoginStatus()
    if (!isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      wx.switchTab({
        url: '/pages/index/index'
      })
      return
    }
    // 刷新列表
    this.refreshList()
  },

  onPullDownRefresh: function () {
    this.setData({ refreshing: true })
    this.refreshList()
  },

  onReachBottom: function () {
    if (!this.data.loading && this.data.hasMore) {
      this.loadOrderList()
    }
  },

  // 刷新列表
  refreshList: function () {
    this.setData({
      orderList: [],
      offset: 0,
      hasMore: true,
      initialLoading: true
    }, () => {
      this.loadOrderList()
    })
  },

  // 筛选
  onFilterTap: function (e) {
    const status = e.currentTarget.dataset.status
    this.setData({
      statusFilter: status,
      orderList: [],
      offset: 0,
      hasMore: true,
      initialLoading: true
    }, () => {
      this.loadOrderList()
    })
  },

  // 加载订单列表
  loadOrderList: async function () {
    if (this.data.loading) return

    this.setData({ loading: true })

    try {
      const res = await wx.cloud.callFunction({
        name: 'getOrderList',
        data: {
          type: 'client',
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
          hasMore: res.result.hasMore || newList.length === PAGE_SIZE,
          initialLoading: false,
          refreshing: false
        })
      } else {
        this.setData({
          initialLoading: false,
          refreshing: false
        })
        wx.showToast({ title: res.result.message || '加载失败', icon: 'none' })
      }
    } catch (err) {
      console.error('loadOrderList error:', err)
      this.setData({
        initialLoading: false,
        refreshing: false
      })
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
    } finally {
      this.setData({ loading: false })
      wx.stopPullDownRefresh()
    }
  },

  // 跳转到订单详情
  onOrderTap: function (e) {
    const order = e.currentTarget.dataset.order
    wx.navigateTo({
      url: `/pages/order-detail/detail?orderId=${order._id}`
    })
  },

  // 去提交工单
  goSubmit: function () {
    wx.switchTab({
      url: '/pages/submit/submit'
    })
  },

  // 重试加载
  retryLoad: function () {
    this.refreshList()
  },

  // 格式化时间
  formatTime: function (timestamp) {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hour = String(date.getHours()).padStart(2, '0')
    const minute = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hour}:${minute}`
  },

  // 格式化相对时间（今天、昨天等）
  formatRelativeTime: function (timestamp) {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now - date
    const oneDay = 24 * 60 * 60 * 1000

    if (diff < oneDay && date.getDate() === now.getDate()) {
      return '今天 ' + this.formatTime(timestamp).split(' ')[1]
    } else if (diff < 2 * oneDay && date.getDate() === now.getDate() - 1) {
      return '昨天 ' + this.formatTime(timestamp).split(' ')[1]
    } else {
      return this.formatTime(timestamp)
    }
  },

  // 取消订单
  cancelOrder: async function (e) {
    const orderId = e.currentTarget.dataset.id

    wx.showModal({
      title: '确认取消',
      content: '确定要取消这个工单吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '取消中...' })

          try {
            const result = await wx.cloud.callFunction({
              name: 'updateOrder',
              data: {
                orderId: orderId,
                status: 'cancelled',
                type: 'client'
              }
            })

            wx.hideLoading()

            if (result.result.success) {
              wx.showToast({ title: '已取消', icon: 'success' })
              this.refreshList()
            } else {
              wx.showToast({ title: result.result.message || '取消失败', icon: 'none' })
            }
          } catch (err) {
            wx.hideLoading()
            console.error('cancelOrder error:', err)
            wx.showToast({ title: '取消失败', icon: 'none' })
          }
        }
      }
    })
  }
})
