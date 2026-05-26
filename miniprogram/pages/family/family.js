const cloudApi = require('../../utils/cloudApi')
const app = getApp()

Page({
  data: {
    babyName: '宝宝',
    currentRole: 'parent',
    roleText: '父母',
    inviteCode: '',
    groups: [],
    loadingMembers: false,
    isMembersEmpty: false,
    pendingRequestCount: 0
  },

  onShow() {
    this.setData({ babyName: app.globalData.babyName || '宝宝', currentRole: app.globalData.currentRole || 'parent', roleText: app.globalData.roleText || '父母' })
    this.syncRole().then(() => {
      this.loadMembers()
      this.loadPendingRequests()
    })
    this.loadInviteCode()
  },

  syncRole() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) return Promise.resolve()
    return cloudApi.getMyRole({ space_id: spaceId }).then(res => {
      if (!res || !res.ok || res.need_join) return
      app.globalData.currentRole = res.role || 'family'
      app.globalData.currentSide = res.side || 'both'
      app.globalData.currentRelation = res.relation || (res.member && res.member.relation) || ''
      app.globalData.roleText = app.globalData.currentRole === 'parent' ? '父母' : (app.globalData.currentRole === 'caregiver' ? '育儿嫂' : '家人')
      app.globalData.memberAvatarUrl = res.member && res.member.avatar_url ? res.member.avatar_url : ''
      this.setData({ currentRole: app.globalData.currentRole, roleText: app.globalData.roleText })
    }).catch(err => console.warn('同步身份失败', err))
  },

  loadMembers() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) {
      this.setData({ groups: [], isMembersEmpty: true })
      return
    }
    this.setData({ loadingMembers: true })
    cloudApi.listMembers({ space_id: spaceId }).then(res => {
      const groups = res && res.ok ? (res.groups || []) : []
      this.setData({
        groups,
        isMembersEmpty: groups.length === 0,
        loadingMembers: false
      })
    }).catch(err => {
      console.warn('读取成员失败', err)
      this.setData({ groups: [], isMembersEmpty: true, loadingMembers: false })
    })
  },

  loadPendingRequests() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId || this.data.currentRole !== 'parent') {
      this.setPendingRequestCount(0)
      return
    }
    cloudApi.listJoinRequests({ space_id: spaceId }).then(res => {
      const count = res && res.ok ? (res.requests || []).length : 0
      this.setPendingRequestCount(count)
    }).catch(err => console.warn('读取申请数量失败', err))
  },

  setPendingRequestCount(count) {
    this.setData({ pendingRequestCount: count })
    if (count > 0) {
      wx.setTabBarBadge({ index: 3, text: String(count) }).catch(() => {})
    } else {
      wx.removeTabBarBadge({ index: 3 }).catch(() => {})
    }
  },

  loadInviteCode() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) return
    cloudApi.getCurrentSpace({ space_id: spaceId }).then(res => {
      if (res.ok && res.space) {
        const babyName = res.space.baby_name || '宝宝'
        app.globalData.babyName = babyName
        this.setData({ babyName, inviteCode: res.space.invite_code || spaceId })
      }
    }).catch(err => console.warn('读取邀请码失败', err))
  },

  inviteMember() {
    if (this.data.currentRole !== 'parent') { wx.showToast({ title: '只有父母可以邀请成员', icon: 'none' }); return }
    if (!this.data.inviteCode) { wx.showToast({ title: '请先创建小院', icon: 'none' }); return }
    wx.setClipboardData({
      data: this.data.inviteCode,
      success: () => wx.showModal({ title: '邀请码已复制', content: `请把邀请码 ${this.data.inviteCode} 发给家人。家人打开体验版后，在加入页输入邀请码即可申请加入。`, showCancel: false })
    })
  },

  goRequests() {
    if (this.data.currentRole !== 'parent') { wx.showToast({ title: '只有父母可以处理申请', icon: 'none' }); return }
    wx.navigateTo({ url: '/pages/requests/requests' })
  },

  goJoin() { wx.navigateTo({ url: '/pages/setup/setup' }) },

  onShareAppMessage() {
    return { title: `邀请你加入${this.data.babyName}的宝宝小院`, path: '/pages/index/index', imageUrl: '' }
  }
})
