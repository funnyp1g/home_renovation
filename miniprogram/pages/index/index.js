// pages/index/index.js
// 微信登录
const app = getApp()

// 默认头像
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

Page({
  data: {
    // 联系我们弹窗显示状态
    showContactModal: false,
    // 登录弹窗显示状态
    showLoginModal: false,
    // 用户信息
    userInfo: null,
    // 是否是管理员
    isAdmin: false,
    // 登录表单
    loginForm: {
      avatarUrl: '',
      nickName: '',
      phoneNumber: ''
    },
    // 登录状态
    isLoggingIn: false
  },

  onLoad: function (options) {
    this.loadUserInfo()
  },

  onShow: function () {
    this.loadUserInfo()
  },

  // 加载用户信息
  loadUserInfo: function () {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.setData({ userInfo })
      // 检查是否是管理员
      this.checkAdmin(userInfo.openid)
    }
  },

  // 检查是否是管理员
  checkAdmin: async function (openid) {
    if (!openid) return

    try {
      const res = await wx.cloud.callFunction({
        name: 'checkAdmin',
        data: { openid }
      })
      this.setData({ isAdmin: res.result.isAdmin || false })
    } catch (err) {
      console.error('checkAdmin error:', err)
      this.setData({ isAdmin: false })
    }
  },

  // 显示登录弹窗
  showLoginModal: function () {
    wx.hideTabBar()
    this.setData({ showLoginModal: true })
  },

  // 关闭登录弹窗
  closeLoginModal: function () {
    wx.showTabBar()
    this.setData({
      showLoginModal: false,
      loginForm: {
        avatarUrl: '',
        nickName: '',
        phoneNumber: ''
      }
    })
  },

  /**
   * 头像选择
   */
  onChooseAvatar: function (e) {
    const { avatarUrl } = e.detail
    this.setData({
      'loginForm.avatarUrl': avatarUrl
    })
    // 自动生成默认昵称
    if (!this.data.loginForm.nickName) {
      const randomNum = Math.floor(Math.random() * 10000)
      this.setData({
        'loginForm.nickName': `用户${randomNum}`
      })
    }
  },

  /**
   * 昵称输入
   */
  onNickNameInput: function (e) {
    const nickName = e.detail.value
    if (nickName) {
      this.setData({
        'loginForm.nickName': nickName
      })
    }
  },

  /**
   * 昵称失去焦点
   */
  onNickNameBlur: function (e) {
    const nickName = e.detail.value
    if (nickName) {
      this.setData({
        'loginForm.nickName': nickName
      })
    }
  },

  /**
   * 手机号输入
   */
  onPhoneInput: function (e) {
    const phone = e.detail.value
    this.setData({
      'loginForm.phoneNumber': phone
    })
  },

  /**
   * 执行登录
   */
  doLogin: function () {
    let { avatarUrl, nickName, phoneNumber } = this.data.loginForm

    // 头像：如果不填则使用默认头像
    if (!avatarUrl) {
      avatarUrl = defaultAvatarUrl
    }

    // 验证昵称
    if (!nickName || nickName.trim().length === 0) {
      wx.showToast({ title: '请输入昵称', icon: 'none' })
      return
    }

    // 验证手机号
    if (!phoneNumber) {
      wx.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }

    if (!/^1[3-9]\d{9}$/.test(phoneNumber)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }

    this.setData({ isLoggingIn: true })
    wx.showLoading({ title: '登录中...' })

    // 调用 login 云函数
    wx.cloud.callFunction({
      name: 'login',
      data: {
        userInfo: {
          avatarUrl: avatarUrl,
          nickName: nickName.trim()
        },
        phoneNumber: phoneNumber
      }
    }).then(res => {
      wx.hideLoading()

      if (res.result.success) {
        const { userId, openid, sessionToken, userInfo } = res.result

        const userData = {
          ...userInfo,
          openid: openid,
          _id: userId,
          sessionToken: sessionToken
        }

        wx.setStorageSync('userInfo', userData)
        app.globalData.userInfo = userData

        wx.showTabBar()

        this.setData({
          userInfo: userData,
          showLoginModal: false,
          isLoggingIn: false,
          loginForm: {
            avatarUrl: '',
            nickName: '',
            phoneNumber: ''
          }
        })

        wx.showToast({ title: '登录成功', icon: 'success' })
      } else {
        this.setData({ isLoggingIn: false })
        wx.showToast({ title: res.result.message || '登录失败', icon: 'none' })
      }
    }).catch(err => {
      wx.hideLoading()
      this.setData({ isLoggingIn: false })
      wx.showTabBar()
      console.error('登录失败:', err)
      wx.showToast({ title: '登录失败，请重试', icon: 'none' })
    })
  },

  // 跳转到提交工单页
  goSubmit: function (e) {
    if (!app.checkLoginStatus()) {
      this.showLoginModal()
      return
    }

    const serviceType = e.currentTarget.dataset.type
    if (serviceType) {
      wx.setStorageSync('serviceType', serviceType)
    }
    wx.navigateTo({
      url: '/pages/submit/submit'
    })
  },

  // 跳转到订单列表页
  goOrderList: function () {
    if (!app.checkLoginStatus()) {
      this.showLoginModal()
      return
    }

    wx.switchTab({
      url: '/pages/order-list/order-list'
    })
  },

  // 联系我们
  contactUs: function () {
    this.setData({ showContactModal: true })
  },

  closeContactModal: function () {
    this.setData({ showContactModal: false })
  },

  stopPropagation: function () {},

  makePhoneCall: function () {
    wx.makePhoneCall({
      phoneNumber: '19941188098'
    })
  },

  goAdmin: function () {
    if (!app.checkLoginStatus()) {
      this.showLoginModal()
      return
    }

    wx.navigateTo({
      url: '/pages/admin/admin'
    })
  }
})