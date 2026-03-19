// pages/submit/submit.js
const app = getApp()

Page({
  data: {
    // 装修类型
    decorationTypes: [
      { label: '新房装修', value: '新房装修' },
      { label: '旧房改造', value: '旧房改造' },
      { label: '局部改造', value: '局部改造' },
      { label: '精装房改造', value: '精装房改造' },
      { label: '其他', value: '其他' }
    ],
    decorationTypeIndex: null,
    // 小区名称
    communityName: '',
    // 户型
    houseTypes: ['一居室', '两居室', '三居室', '四居室', '复式', '别墅', '其他'],
    houseTypeIndex: null,
    // 预算
    budgetRanges: [
      { label: '5 万以下', value: 5 },
      { label: '5-10 万', value: 10 },
      { label: '10-15 万', value: 15 },
      { label: '15-20 万', value: 20 },
      { label: '20-30 万', value: 30 },
      { label: '30 万以上', value: 30 }
    ],
    budgetIndex: null,
    // 期望入住时间
    expectation: '',
    // 其他
    customerName: '',
    customerPhone: '',
    area: '',
    requirementsLength: 0,
    submitting: false,
    // 表单验证状态
    formErrors: {
      customerName: '',
      customerPhone: '',
      decorationType: '',
      communityName: '',
      area: ''
    },
    // 实时验证状态
    validated: {
      customerName: false,
      customerPhone: false,
      decorationType: false,
      communityName: false,
      area: false
    },
    // 进度条
    formProgress: 0
  },

  onShow: function () {
    // 检查登录状态
    app.checkLoginStatus()
  },

  onLoad: function (options) {
    // 页面加载时初始化
    this.updateFormProgress()

    // 检查是否有预选择的装修类型
    const serviceType = wx.getStorageSync('serviceType')
    if (serviceType) {
      let decorationTypeIndex = null
      if (serviceType === 'new') {
        decorationTypeIndex = 0 // 新房装修
      } else if (serviceType === 'renovation') {
        decorationTypeIndex = 1 // 旧房改造
      }

      if (decorationTypeIndex !== null) {
        this.setData({
          decorationTypeIndex: decorationTypeIndex
        }, () => {
          this.validateField('decorationType', true)
          this.updateFormProgress()
        })
      }
      wx.removeStorageSync('serviceType')
    }
  },

  // 装修类型选择
  onDecorationTypeChange: function (e) {
    this.setData({
      decorationTypeIndex: e.detail.value
    }, () => {
      this.validateField('decorationType', true)
      this.updateFormProgress()
    })
  },

  // 小区名称输入
  onCommunityInput: function (e) {
    this.setData({ communityName: e.detail.value })
    this.validateField('communityName', false)
    this.updateFormProgress()
  },

  onCommunityBlur: function (e) {
    this.validateField('communityName', true)
  },

  // 户型选择
  onHouseTypeChange: function (e) {
    this.setData({
      houseTypeIndex: e.detail.value
    })
  },

  // 预算选择
  onBudgetChange: function (e) {
    this.setData({
      budgetIndex: e.detail.value
    })
  },

  // 期望入住时间选择
  onExpectationChange: function (e) {
    this.setData({
      expectation: e.detail.value
    })
  },

  // 文本框输入
  onRequirementsInput: function (e) {
    this.setData({
      requirementsLength: e.detail.value.length
    })
  },

  // 实时验证字段
  validateField: function (field, showError = false) {
    const errors = { ...this.data.formErrors }
    const validated = { ...this.data.validated }
    let isValid = true

    switch (field) {
      case 'customerName':
        const name = this.data.customerName
        if (!name) {
          errors.customerName = showError ? '请输入姓名' : ''
          isValid = false
        } else if (name.length < 2) {
          errors.customerName = showError ? '姓名至少需要2个字符' : ''
          isValid = false
        } else {
          errors.customerName = ''
        }
        break

      case 'customerPhone':
        const phone = this.data.customerPhone
        if (!phone) {
          errors.customerPhone = showError ? '请输入手机号' : ''
          isValid = false
        } else if (!/^1[3-9]\d{9}$/.test(phone)) {
          errors.customerPhone = showError ? '请输入正确的11位手机号' : ''
          isValid = false
        } else {
          errors.customerPhone = ''
        }
        break

      case 'decorationType':
        if (this.data.decorationTypeIndex === null) {
          errors.decorationType = showError ? '请选择装修类型' : ''
          isValid = false
        } else {
          errors.decorationType = ''
        }
        break

      case 'communityName':
        const community = this.data.communityName
        if (!community || community.trim().length === 0) {
          errors.communityName = showError ? '请输入小区名称' : ''
          isValid = false
        } else if (community.trim().length < 2) {
          errors.communityName = showError ? '小区名称至少2个字符' : ''
          isValid = false
        } else {
          errors.communityName = ''
        }
        break

      case 'area':
        const area = this.data.area
        if (!area) {
          errors.area = showError ? '请输入房屋面积' : ''
          isValid = false
        } else {
          const areaNum = Number(area)
          if (isNaN(areaNum) || areaNum <= 0) {
            errors.area = showError ? '请输入有效的面积' : ''
            isValid = false
          } else if (areaNum > 10000) {
            errors.area = showError ? '面积不能大于10000㎡' : ''
            isValid = false
          } else {
            errors.area = ''
          }
        }
        break
    }

    validated[field] = isValid
    this.setData({ formErrors: errors, validated })
    return isValid
  },

  // 输入时实时验证
  onInput: function (e) {
    const { field } = e.currentTarget.dataset
    this.setData({ [field]: e.detail.value })
    this.validateField(field, false)
    this.updateFormProgress()
  },

  // 更新表单进度
  updateFormProgress: function () {
    const requiredFields = ['customerName', 'customerPhone', 'decorationType', 'communityName', 'area']
    let completed = 0

    requiredFields.forEach(field => {
      if (this.data.validated[field]) {
        completed++
      }
    })

    const progress = Math.round((completed / requiredFields.length) * 100)
    this.setData({ formProgress: progress })
  },

  // 失去焦点时验证
  onBlur: function (e) {
    const { field } = e.currentTarget.dataset
    this.validateField(field, true)
  },

  // 提交表单
  onSubmit: async function (e) {
    // 验证所有必填字段
    const requiredFields = ['customerName', 'customerPhone', 'decorationType', 'communityName', 'area']
    let hasError = false

    requiredFields.forEach(field => {
      if (!this.validateField(field, true)) {
        hasError = true
      }
    })

    if (hasError) {
      wx.showToast({ title: '请完善必填信息', icon: 'none' })
      return
    }

    this.setData({ submitting: true })
    wx.showLoading({ title: '提交中...' })

    try {
      const res = await wx.cloud.callFunction({
        name: 'submitOrder',
        data: {
          customerName: this.data.customerName.trim(),
          customerPhone: this.data.customerPhone.trim(),
          decorationType: this.data.decorationTypes[this.data.decorationTypeIndex].value,
          communityName: this.data.communityName.trim(),
          area: this.data.area,
          houseType: this.data.houseTypes[this.data.houseTypeIndex] || '',
          budget: (this.data.budgetIndex >= 0 && this.data.budgetRanges[this.data.budgetIndex]) ? this.data.budgetRanges[this.data.budgetIndex].value : 0,
          expectation: this.data.expectation,
          requirements: ''
        }
      })

      if (res.result.success) {
        wx.showToast({ title: '提交成功', icon: 'success' })
        // 重置表单
        this.resetForm()
        // 跳转到订单列表
        setTimeout(() => {
          wx.switchTab({
            url: '/pages/order-list/order-list'
          })
        }, 1500)
      } else {
        wx.showToast({ title: res.result.message || '提交失败', icon: 'none' })
      }
    } catch (err) {
      console.error('submit error:', err)
      wx.showToast({ title: '提交失败，请稍后重试', icon: 'none' })
    } finally {
      this.setData({ submitting: false })
      wx.hideLoading()
    }
  },

  // 重置表单
  resetForm: function () {
    this.setData({
      decorationTypeIndex: null,
      communityName: '',
      customerName: '',
      customerPhone: '',
      area: '',
      houseTypeIndex: null,
      budgetIndex: null,
      expectation: '',
      requirementsLength: 0,
      formErrors: {
        customerName: '',
        customerPhone: '',
        decorationType: '',
        communityName: '',
        area: ''
      },
      validated: {
        customerName: false,
        customerPhone: false,
        decorationType: false,
        communityName: false,
        area: false
      },
      formProgress: 0
    })
  }
})
