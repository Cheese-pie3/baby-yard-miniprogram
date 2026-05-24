const cloudApi = require('../../utils/cloudApi')
const app = getApp()

Page({
  data: {
    babyName: '可颂',
    birthday: '2025-12-05',
    inviteCode: '1205',
    relation: '妈妈',
    loading: false
  },

  onBabyNameInput(e) { this.setData({ babyName: e.detail.value }) },
  onBirthdayChange(e) { this.setData({ birthday: e.detail.value }) },
  onInviteCodeInput(e) { this.setData({ inviteCode: e.detail.value }) },
  chooseRelation(e) { this.setData({ relation: e.currentTarget.dataset.relation }) },

  createSpace() {
    if (!this.data.babyName) { wx.showToast({ title: '请填写宝宝昵称', icon: 'none' }); return }
    if (!this.data.inviteCode) { wx.showToast({ title: '请设置邀请码', icon: 'none' }); return }

    this.setData({ loading: true })
    cloudApi.createSpace({
      baby_name: this.data.babyName,
      birthday: this.data.birthday,
      invite_code: this.data.inviteCode,
      relation: this.data.relation,
      avatar_text: '🥐'
    }).then(res => {
      this.setData({ loading: false })
      if (!res.ok) { wx.showToast({ title: res.message || '创建失败', icon: 'none' }); return }
      app.globalData.currentSpaceId = res.space_id
      app.globalData.babyName = res.space.baby_name
      app.globalData.babyBirthday = res.space.birthday
      app.globalData.currentSpace = res.space
      app.globalData.currentRole = 'parent'
      app.globalData.currentRelation = this.data.relation
      app.globalData.roleText = '父母'
      wx.setStorageSync('currentSpaceId', res.space_id)
      wx.showModal({
        title: '创建成功',
        content: `已经创建宝宝小院。邀请码：${res.space.invite_code}，可发给家人输入加入。`,
        showCancel: false,
        success: () => wx.switchTab({ url: '/pages/index/index' })
      })
    }).catch(err => {
      this.setData({ loading: false })
      console.error(err)
      wx.showToast({ title: '云函数调用失败', icon: 'none' })
    })
  }
})
