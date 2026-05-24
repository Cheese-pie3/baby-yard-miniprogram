const cloudApi = require('../../utils/cloudApi')
const app = getApp()

function calcDays(birthday) {
  if (!birthday) return 0
  const birth = new Date(String(birthday).replace(/\./g, '-'))
  const now = new Date()
  if (Number.isNaN(birth.getTime())) return 0
  birth.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.max(0, Math.floor((now - birth) / (1000 * 60 * 60 * 24)) + 1)
}

Page({
  data: {
    babyName: '可颂',
    birthday: '',
    days: 0,
    inviteCode: '',
    role: '父母',
    avatarUrl: ''
  },

  onShow() {
    this.setData({ role: app.globalData.roleText || '父母', avatarUrl: wx.getStorageSync('babyAvatarUrl') || app.globalData.babyAvatarUrl || '' })
    this.loadCurrentSpace()
  },

  loadCurrentSpace() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) {
      const birthday = app.globalData.babyBirthday || ''
      this.setData({ babyName: app.globalData.babyName || '可颂', birthday, days: calcDays(birthday) })
      return
    }
    cloudApi.getCurrentSpace({ space_id: spaceId }).then(res => {
      if (!res.ok || !res.space) return
      const space = res.space
      const birthday = space.birthday || ''
      const avatarUrl = wx.getStorageSync('babyAvatarUrl') || space.avatar_url || ''
      app.globalData.babyName = space.baby_name || '可颂'
      app.globalData.babyBirthday = birthday
      app.globalData.babyAvatarUrl = avatarUrl
      app.globalData.currentSpace = space
      this.setData({ babyName: app.globalData.babyName, birthday, days: calcDays(birthday), inviteCode: space.invite_code || '', avatarUrl })
    }).catch(err => console.warn('load baby profile failed', err))
  },

  chooseAvatar() {
    wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album', 'camera'] }).then(res => {
      const file = res.tempFiles && res.tempFiles[0]
      if (!file) return
      const localPath = file.tempFilePath
      this.setData({ avatarUrl: localPath })
      wx.setStorageSync('babyAvatarUrl', localPath)
      app.globalData.babyAvatarUrl = localPath
      this.uploadAvatar(localPath)
    }).catch(() => {})
  },

  uploadAvatar(filePath) {
    if (!wx.cloud || !filePath) return
    const ext = filePath.split('.').pop() || 'jpg'
    wx.cloud.uploadFile({ cloudPath: `baby-yard/avatar-${Date.now()}.${ext}`, filePath }).then(res => {
      if (!res.fileID) return
      this.setData({ avatarUrl: res.fileID })
      wx.setStorageSync('babyAvatarUrl', res.fileID)
      app.globalData.babyAvatarUrl = res.fileID
      wx.showToast({ title: '头像已更新', icon: 'success' })
    }).catch(() => {
      wx.showToast({ title: '已更换本地预览', icon: 'none' })
    })
  },

  copyInviteCode() {
    if (!this.data.inviteCode) { wx.showToast({ title: '暂无邀请码', icon: 'none' }); return }
    wx.setClipboardData({ data: this.data.inviteCode, success: () => wx.showToast({ title: '邀请码已复制', icon: 'success' }) })
  }
})
