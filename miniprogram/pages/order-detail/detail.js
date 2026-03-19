// pages/order-detail/detail.js
const app = getApp()

Page({
  data: {
    orderId: '',
    order: null,
    loading: false,
    statusMap: {
      'pending': '待接单',
      'accepted': '已接单',
      'cancelled': '已取消'
    },
    // 状态颜色配置
    statusColors: {
      'pending': '#FF5A5F',
      'accepted': '#2563EB',
      'cancelled': '#94A3B8'
    }
  },

  onShow: function () {
    // 检查登录状态
    app.checkLoginStatus()
  },

  onLoad: function (options) {
    if (options.orderId) {
      this.setData({ orderId: options.orderId })
      this.loadOrderDetail()
    } else {
      wx.showToast({ title: '订单ID无效', icon: 'none' })
      wx.navigateBack()
    }
  },

  // 使用新的 getOrderDetail 云函数获取订单详情
  loadOrderDetail: async function () {
    this.setData({ loading: true })
    wx.showLoading({ title: '加载中...' })

    try {
      const res = await wx.cloud.callFunction({
        name: 'getOrderDetail',
        data: {
          orderId: this.data.orderId,
          type: 'client'
        }
      })

      if (res.result.success) {
        this.setData({
          order: res.result.order
        })
      } else {
        wx.showToast({
          title: res.result.message || '订单不存在',
          icon: 'none'
        })
        setTimeout(() => wx.navigateBack(), 1500)
      }
    } catch (err) {
      console.error('loadOrderDetail error:', err)
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
      this.setData({ loading: false })
    }
  },

  // 下拉刷新
  onPullDownRefresh: async function () {
    await this.loadOrderDetail()
    wx.stopPullDownRefresh()
  },

  // 分享功能
  onShareAppMessage: function () {
    const { order } = this.data
    const communityName = order && order.communityName ? order.communityName : '订单详情'
    return {
      title: '虞美居-工单：' + communityName,
      path: '/pages/order-detail/detail?orderId=' + this.data.orderId
    }
  },

  makeCall: function () {
    // 客户端不允许拨打自己的电话，可以提示或隐藏此功能
    wx.showToast({ title: '如需修改联系方式，请联系客服', icon: 'none' })
  },

  // 格式化时间（备用，如果云函数没有格式化）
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

  // 取消订单
  cancelOrder: async function () {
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
                orderId: this.data.orderId,
                status: 'cancelled',
                type: 'client'
              }
            })

            wx.hideLoading()

            if (result.result.success) {
              wx.showToast({ title: '已取消', icon: 'success' })
              // 重新加载订单详情
              this.loadOrderDetail()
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
