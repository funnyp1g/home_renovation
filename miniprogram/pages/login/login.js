// pages/login/login.js
// 微信登录页面
//
// 云开发环境下，云函数可通过 cloud.getWXContext() 直接获取 openid
// 无需手动调用 wx.login() 和 code2Session
const app = getApp()

// 默认头像
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

Page({
  data: {
    userInfo: {
      avatarUrl: '',
      nickName: '',
      phoneNumber: ''
    },
    isLoggingIn: false
  },

  onLoad: function (options) {
    // 检查是否已登录
    this.checkLoginStatus()
  },

  // 检查登录状态
  checkLoginStatus: function () {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo && userInfo.phoneNumber) {
      // 已登录，跳转到首页
      wx.switchTab({
        url: '/pages/index/index'
      })
    }
  },

  /**
   * 头像选择回调
   * 使用 button open-type="chooseAvatar"
   */
  onChooseAvatar: function (e) {
    const { avatarUrl } = e.detail
    this.setData({
      'userInfo.avatarUrl': avatarUrl
    })
    // 自动生成默认昵称
    if (!this.data.userInfo.nickName) {
      const randomNum = Math.floor(Math.random() * 10000)
      this.setData({
        'userInfo.nickName': `用户${randomNum}`
      })
    }
  },

  /**
   * 昵称输入
   * 使用 input type="nickname" 可获取微信昵称
   */
  onNickNameInput: function (e) {
    const nickName = e.detail.value
    if (nickName) {
      this.setData({
        'userInfo.nickName': nickName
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
        'userInfo.nickName': nickName
      })
    }
  },

  /**
   * 手机号输入
   */
  onPhoneInput: function (e) {
    const phone = e.detail.value
    this.setData({
      'userInfo.phoneNumber': phone
    })
  },

  /**
   * 执行登录
   */
  doLogin: function () {
    let { avatarUrl, nickName, phoneNumber } = this.data.userInfo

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
    // 云开发自动获取 openid，无需传 code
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

        // 保存登录态
        const userData = {
          ...userInfo,
          openid: openid,
          _id: userId,
          sessionToken: sessionToken
        }

        wx.setStorageSync('userInfo', userData)
        app.globalData.userInfo = userData

        wx.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500
        })

        // 跳转到首页
        setTimeout(() => {
          wx.switchTab({
            url: '/pages/index/index'
          })
        }, 1500)
      } else {
        this.setData({ isLoggingIn: false })
        wx.showToast({
          title: res.result.message || '登录失败',
          icon: 'none'
        })
      }
    }).catch(err => {
      wx.hideLoading()
      this.setData({ isLoggingIn: false })
      console.error('登录失败:', err)
      wx.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      })
    })
  }
})