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
    babyName: '宝宝',
    avatarText: '👶',
    birthday: '',
    days: 0,
    inviteCode: '',
    role: '父母',
    currentRole: 'visitor',
    avatarUrl: '',
    memberAvatarUrl: '',
    memberAvatarText: '家',
    memberRelation: '',
    savingMemberAvatar: false,
    editVisible: false,
    savingProfile: false,
    editForm: {
      babyName: '',
      birthday: '',
      avatarText: '👶'
    }
  },

  onShow() {
    this.setData({
      currentRole: app.globalData.currentRole || 'visitor',
      role: app.globalData.roleText || '父母',
      avatarUrl: wx.getStorageSync('babyAvatarUrl') || app.globalData.babyAvatarUrl || ''
    })
    this.syncRole()
    this.loadCurrentSpace()
  },

  syncRole() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) return
    cloudApi.getMyRole({ space_id: spaceId }).then(res => {
      if (res && res.ok && !res.need_join) {
        const role = res.role || 'family'
        const roleText = role === 'parent' ? '父母' : (role === 'caregiver' ? '育儿嫂' : '家人')
        const relation = res.relation || (res.member && res.member.relation) || roleText
        const memberAvatarUrl = res.member && res.member.avatar_url ? res.member.avatar_url : ''
        app.globalData.currentRole = role
        app.globalData.currentSide = res.side || 'both'
        app.globalData.currentRelation = relation
        app.globalData.roleText = roleText
        app.globalData.memberAvatarUrl = memberAvatarUrl
        this.setData({
          currentRole: role,
          role: roleText,
          memberRelation: relation,
          memberAvatarText: String(relation || roleText || '家').slice(0, 1),
          memberAvatarUrl
        })
      }
    }).catch(err => {
      console.warn('sync profile role failed', err)
    })
  },

  loadCurrentSpace() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) {
      const birthday = app.globalData.babyBirthday || ''
      this.setData({ babyName: app.globalData.babyName || '宝宝', avatarText: app.globalData.avatarText || '👶', birthday, days: calcDays(birthday) })
      return
    }
    cloudApi.getCurrentSpace({ space_id: spaceId }).then(res => {
      if (!res.ok || !res.space) return
      const space = res.space
      const birthday = space.birthday || ''
      const avatarUrl = wx.getStorageSync('babyAvatarUrl') || space.avatar_url || ''
      app.globalData.babyName = space.baby_name || '宝宝'
      app.globalData.babyBirthday = birthday
      app.globalData.avatarText = space.avatar_text || '👶'
      app.globalData.babyAvatarUrl = avatarUrl
      app.globalData.currentSpace = space
      this.setData({
        babyName: app.globalData.babyName,
        avatarText: app.globalData.avatarText,
        birthday,
        days: calcDays(birthday),
        inviteCode: space.invite_code || '',
        avatarUrl,
        editForm: { babyName: app.globalData.babyName, birthday, avatarText: app.globalData.avatarText }
      })
    }).catch(err => console.warn('load baby profile failed', err))
  },

  openEditProfile() {
    if (this.data.currentRole !== 'parent') {
      wx.showToast({ title: '只有父母可以修改资料', icon: 'none' })
      return
    }
    this.setData({
      editVisible: true,
      editForm: {
        babyName: this.data.babyName,
        birthday: this.data.birthday,
        avatarText: this.data.avatarText
      }
    })
  },

  closeEditProfile() {
    this.setData({ editVisible: false })
  },

  onEditNameInput(e) {
    this.setData({ 'editForm.babyName': e.detail.value })
  },

  onBirthdayChange(e) {
    this.setData({ 'editForm.birthday': e.detail.value })
  },

  onAvatarTextInput(e) {
    this.setData({ 'editForm.avatarText': e.detail.value })
  },

  saveProfile() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    const babyName = String(this.data.editForm.babyName || '').trim()
    const birthday = this.data.editForm.birthday
    const avatarText = String(this.data.editForm.avatarText || '').trim()
    if (!spaceId) { wx.showToast({ title: '请先创建小院', icon: 'none' }); return }
    if (!babyName) { wx.showToast({ title: '请填写宝宝名字', icon: 'none' }); return }
    if (!birthday) { wx.showToast({ title: '请选择生日', icon: 'none' }); return }
    if (!avatarText) { wx.showToast({ title: '请填写小院图标', icon: 'none' }); return }

    this.setData({ savingProfile: true })
    cloudApi.updateSpace({ space_id: spaceId, baby_name: babyName, birthday, avatar_text: avatarText }).then(res => {
      this.setData({ savingProfile: false })
      if (!res.ok) {
        wx.showToast({ title: res.message || '保存失败', icon: 'none' })
        return
      }
      const space = res.space || {}
      const nextName = space.baby_name || babyName
      const nextBirthday = space.birthday || birthday
      const nextAvatarText = space.avatar_text || avatarText
      app.globalData.babyName = nextName
      app.globalData.babyBirthday = nextBirthday
      app.globalData.avatarText = nextAvatarText
      app.globalData.currentSpace = space
      this.setData({
        babyName: nextName,
        avatarText: nextAvatarText,
        birthday: nextBirthday,
        days: calcDays(nextBirthday),
        editVisible: false,
        editForm: { babyName: nextName, birthday: nextBirthday, avatarText: nextAvatarText }
      })
      wx.showToast({ title: '已保存', icon: 'success' })
    }).catch(err => {
      console.error(err)
      this.setData({ savingProfile: false })
      wx.showToast({ title: '云函数失败', icon: 'none' })
    })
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

  chooseMemberAvatar() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) { wx.showToast({ title: '请先加入小院', icon: 'none' }); return }
    wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album', 'camera'] }).then(res => {
      const file = res.tempFiles && res.tempFiles[0]
      if (!file) return
      this.setData({ memberAvatarUrl: file.tempFilePath, savingMemberAvatar: true })
      this.uploadMemberAvatar(file.tempFilePath)
    }).catch(() => {})
  },

  uploadMemberAvatar(filePath) {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!wx.cloud || !filePath || !spaceId) return
    const ext = filePath.split('.').pop() || 'jpg'
    wx.cloud.uploadFile({ cloudPath: `baby-yard/member-avatar-${Date.now()}.${ext}`, filePath }).then(res => {
      if (!res.fileID) throw new Error('missing fileID')
      return cloudApi.updateMemberProfile({ space_id: spaceId, avatar_url: res.fileID }).then(profileRes => {
        if (!profileRes.ok) throw new Error(profileRes.message || '保存失败')
        this.setData({ memberAvatarUrl: res.fileID, savingMemberAvatar: false })
        app.globalData.memberAvatarUrl = res.fileID
        wx.showToast({ title: '头像已保存', icon: 'success' })
      })
    }).catch(err => {
      console.warn('update member avatar failed', err)
      this.setData({ savingMemberAvatar: false })
      wx.showToast({ title: '头像保存失败', icon: 'none' })
    })
  },

  copyInviteCode() {
    if (!this.data.inviteCode) { wx.showToast({ title: '暂无邀请码', icon: 'none' }); return }
    wx.setClipboardData({ data: this.data.inviteCode, success: () => wx.showToast({ title: '邀请码已复制', icon: 'success' }) })
  }
})
