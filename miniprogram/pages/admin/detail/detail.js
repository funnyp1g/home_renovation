// pages/admin/detail/detail.js
Page({
  data: {
    orderId: '',
    order: null,
    adminNote: '',
    loading: false,
    updating: false,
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
    if (options.orderId) {
      this.setData({ orderId: options.orderId })
      this.loadOrderDetail()
    } else {
      wx.showToast({ title: '订单ID无效', icon: 'none' })
      wx.navigateBack()
    }
  },

  // 使用新的 getOrderDetail 云函数
  loadOrderDetail: async function () {
    this.setData({ loading: true })
    wx.showLoading({ title: '加载中...' })

    try {
      const res = await wx.cloud.callFunction({
        name: 'getOrderDetail',
        data: {
          orderId: this.data.orderId,
          type: 'admin'
        }
      })

      if (res.result.success) {
        this.setData({
          order: res.result.order,
          adminNote: res.result.order.adminNote || ''
        })
      } else {
        wx.showToast({
          title: res.result.message || '工单不存在',
          icon: 'none'
        })
        setTimeout(() => wx.navigateBack(), 1500)
      }
    } catch (err) {
      console.error('loadOrderDetail error:', err)
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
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

  onNoteInput: function (e) {
    this.setData({
      adminNote: e.detail.value
    })
  },

  // 接单
  acceptOrder: async function () {
    wx.showModal({
      title: '确认接单',
      content: '确定要接此工单吗？',
      confirmText: '确认接单',
      cancelText: '取消',
      success: async (res) => {
        if (res.confirm) {
          this.setData({ updating: true })
          wx.showLoading({ title: '处理中...' })

          try {
            const result = await wx.cloud.callFunction({
              name: 'updateOrder',
              data: {
                orderId: this.data.orderId,
                status: 'accepted',
                adminNote: this.data.adminNote,
                type: 'admin'
              }
            })

            if (result.result.success) {
              wx.showToast({ title: '接单成功', icon: 'success' })
              this.loadOrderDetail()
            } else {
              wx.showToast({
                title: result.result.message || '接单失败',
                icon: 'none'
              })
            }
          } catch (err) {
            console.error('acceptOrder error:', err)
            wx.showToast({ title: '操作失败，请重试', icon: 'none' })
          } finally {
            this.setData({ updating: false })
            wx.hideLoading()
          }
        }
      }
    })
  },

  // 取消订单
  cancelOrder: async function () {
    wx.showModal({
      title: '确认取消',
      content: '确定要取消此工单吗？',
      confirmText: '确认取消',
      confirmColor: '#EF4444',
      cancelText: '返回',
      success: async (res) => {
        if (res.confirm) {
          this.setData({ updating: true })
          wx.showLoading({ title: '处理中...' })

          try {
            const result = await wx.cloud.callFunction({
              name: 'updateOrder',
              data: {
                orderId: this.data.orderId,
                status: 'cancelled',
                adminNote: this.data.adminNote,
                type: 'admin'
              }
            })

            if (result.result.success) {
              wx.showToast({ title: '已取消', icon: 'success' })
              this.loadOrderDetail()
            } else {
              wx.showToast({
                title: result.result.message || '取消失败',
                icon: 'none'
              })
            }
          } catch (err) {
            console.error('cancelOrder error:', err)
            wx.showToast({ title: '操作失败，请重试', icon: 'none' })
          } finally {
            this.setData({ updating: false })
            wx.hideLoading()
          }
        }
      }
    })
  },

  // 一键拨打电话
  makeCall: function () {
    if (this.data.order && this.data.order.customerPhone) {
      wx.makePhoneCall({
        phoneNumber: this.data.order.customerPhone,
        fail: () => {
          wx.showToast({ title: '拨号失败', icon: 'none' })
        }
      })
    } else {
      wx.showToast({ title: '电话号码无效', icon: 'none' })
    }
  },

  // 复制信息
  copyInfo: function (e) {
    const { content } = e.currentTarget.dataset
    wx.setClipboardData({
      data: content,
      success: () => {
        wx.showToast({ title: '已复制', icon: 'success' })
      }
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
