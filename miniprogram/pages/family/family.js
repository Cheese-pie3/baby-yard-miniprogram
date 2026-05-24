const cloudApi = require('../../utils/cloudApi')
const app = getApp()

Page({
  data: {
    currentRole: 'parent',
    roleText: '父母',
    inviteCode: '',
    groups: [
      { name: '父母 / 管理员', members: [
        { name: '爸爸', avatar: '爸', role: '管理员', desc: '可看全部内容、管理成员、确认加入申请' },
        { name: '妈妈', avatar: '妈', role: '管理员', desc: '可看全部内容、管理成员、确认加入申请' }
      ] },
      { name: '育儿嫂', members: [
        { name: '王', avatar: '王', role: '照护记录员', desc: '可记录照护和活动；默认不看家庭评论和月度开支' }
      ] },
      { name: '爸爸家', members: [
        { name: '爷爷', avatar: '爷', role: '家人', desc: '老人简化视角：看动态、纪念、宝宝' },
        { name: '奶奶', avatar: '奶', role: '家人', desc: '老人简化视角：看动态、纪念、宝宝' }
      ] },
      { name: '妈妈家', members: [
        { name: '外公', avatar: '外', role: '家人', desc: '老人简化视角：看动态、纪念、宝宝' },
        { name: '外婆', avatar: '婆', role: '家人', desc: '老人简化视角：看动态、纪念、宝宝' }
      ] }
    ]
  },

  onShow() {
    this.setData({ currentRole: app.globalData.currentRole || 'parent', roleText: app.globalData.roleText || '父母' })
    this.syncRole()
    this.loadInviteCode()
  },

  syncRole() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) return
    cloudApi.getMyRole({ space_id: spaceId }).then(res => {
      if (!res || !res.ok || res.need_join) return
      app.globalData.currentRole = res.role || 'family'
      app.globalData.currentSide = res.side || 'both'
      app.globalData.currentRelation = res.relation || (res.member && res.member.relation) || ''
      app.globalData.roleText = app.globalData.currentRole === 'parent' ? '父母' : (app.globalData.currentRole === 'caregiver' ? '育儿嫂' : '家人')
      this.setData({ currentRole: app.globalData.currentRole, roleText: app.globalData.roleText })
    }).catch(err => console.warn('同步身份失败', err))
  },

  loadInviteCode() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) return
    cloudApi.getCurrentSpace({ space_id: spaceId }).then(res => {
      if (res.ok && res.space) this.setData({ inviteCode: res.space.invite_code || spaceId })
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

  goJoin() { wx.navigateTo({ url: '/pages/join/join' }) },

  onShareAppMessage() {
    return { title: '邀请你加入可颂的宝宝小院', path: '/pages/index/index', imageUrl: '' }
  }
})
