// app.js
App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      // 根据环境选择云开发环境ID
      const envId = this.isProduction() ? 'cloud1-2g93qld9789eb02d' : 'cloud1-2g93qld9789eb02d'
      wx.cloud.init({
        env: envId,
        traceUser: true,
      })
    }

    // 从本地存储加载用户信息
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.globalData.userInfo = userInfo
    }
  },

  // 判断是否为正式环境
  isProduction: function () {
    // 可通过以下方式判断：
    // 1. 检查小程序版本：__wxConfig.envVersion === 'release' 为正式版
    // 2. 检查APPID（如果正式和测试用不同小程序）
    const accountInfo = wx.getAccountInfoSync ? wx.getAccountInfoSync() : null
    if (accountInfo && accountInfo.miniProgram.envVersion === 'release') {
      return true
    }
    return false
  },

  // 检查登录状态（不强制跳转，只返回状态）
  checkLoginStatus: function () {
    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo || !userInfo.phoneNumber) {
      return false
    }
    return true
  },

  // 退出登录
  logout: function () {
    wx.removeStorageSync('userInfo')
    this.globalData.userInfo = null
    wx.redirectTo({
      url: '/pages/index/index'
    })
  },

  // 获取当前用户信息
  getUserInfo: function () {
    return this.globalData.userInfo
  },

  // 更新用户信息
  updateUserInfo: function (userInfo) {
    this.globalData.userInfo = userInfo
    wx.setStorageSync('userInfo', userInfo)
  },

  globalData: {
    userInfo: null
  }
})
