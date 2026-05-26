const cloudApi = require('../../utils/cloudApi')
const app = getApp()

function roleText(role) {
  if (role === 'parent') return '父母管理员'
  if (role === 'caregiver') return '育儿嫂'
  return '家人'
}

function sideText(side, role) {
  if (role === 'parent') return '父母管理员'
  if (side === 'father') return '爸爸家'
  if (side === 'mother') return '妈妈家'
  if (side === 'caregiver') return '照护者'
  return '双方家庭'
}

Page({
  data: {
    babyName: '宝宝',
    requests: [],
    sideOptions: [
      { key: 'both', label: '双方家庭' },
      { key: 'father', label: '爸爸家' },
      { key: 'mother', label: '妈妈家' },
      { key: 'caregiver', label: '照护者' }
    ],
    roleOptions: [
      { key: 'parent', label: '父母管理员' },
      { key: 'family', label: '家人' },
      { key: 'caregiver', label: '育儿嫂' }
    ]
  },

  onShow() {
    this.setData({ babyName: app.globalData.babyName || '宝宝' })
    this.loadRequests()
  },

  loadRequests() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) { wx.showToast({ title: '请先创建小院', icon: 'none' }); return }
    cloudApi.getCurrentSpace({ space_id: spaceId }).then(res => {
      if (res.ok && res.space) {
        const babyName = res.space.baby_name || '宝宝'
        app.globalData.babyName = babyName
        this.setData({ babyName })
      }
    }).catch(() => {})
    cloudApi.listJoinRequests({ space_id: spaceId }).then(res => {
      if (res.ok) {
        const requests = (res.requests || []).map(item => {
          const finalRole = item.final_role || item.role_requested || 'family'
          const finalSide = item.final_side || item.suggested_side || (finalRole === 'parent' ? 'both' : 'both')
          return { id: item._id, name: item.nickname || '微信用户', relation: item.relation, time: '待确认', status: item.status === 'pending' ? '待确认' : item.status, role_requested: item.role_requested || 'family', role_text: roleText(item.role_requested || 'family'), final_role: finalRole, final_role_text: roleText(finalRole), suggested_side: item.suggested_side, final_side: finalSide, side_text: sideText(finalSide, finalRole) }
        })
        this.setData({ requests })
        this.updateBadge(requests.length)
      }
    }).catch(err => { console.error(err); wx.showToast({ title: '读取申请失败', icon: 'none' }) })
  },

  updateBadge(count) {
    if (count > 0) {
      wx.setTabBarBadge({ index: 3, text: String(count) }).catch(() => {})
    } else {
      wx.removeTabBarBadge({ index: 3 }).catch(() => {})
    }
  },

  chooseSide(e) {
    const id = e.currentTarget.dataset.id
    const side = e.currentTarget.dataset.side
    this.setData({ requests: this.data.requests.map(item => item.id === id ? { ...item, final_side: side, side_text: sideText(side, item.final_role) } : item) })
  },

  chooseRole(e) {
    const id = e.currentTarget.dataset.id
    const role = e.currentTarget.dataset.role
    this.setData({ requests: this.data.requests.map(item => {
      if (item.id !== id) return item
      const side = role === 'parent' ? 'both' : (role === 'caregiver' ? 'caregiver' : item.final_side)
      return { ...item, final_role: role, final_role_text: roleText(role), final_side: side, side_text: sideText(side, role) }
    }) })
  },

  approve(e) {
    const req = this.data.requests.find(item => item.id === e.currentTarget.dataset.id)
    if (!req) return
    if (req.final_role === 'parent') {
      wx.showModal({ title: '确认为父母管理员？', content: '父母管理员可以发布动态、查看照护和开支、审批成员。请确认对方确实是宝宝父母。', success: modalRes => { if (modalRes.confirm) this.doApprove(req) } })
      return
    }
    this.doApprove(req)
  },

  doApprove(req) {
    cloudApi.reviewJoinRequest({ request_id: req.id, action: 'approved', final_side: req.final_side, final_role: req.final_role }).then(res => {
      wx.showToast({ title: res.ok ? '已同意加入' : '操作失败', icon: res.ok ? 'success' : 'none' })
      this.loadRequests()
    }).catch(err => { console.error(err); wx.showToast({ title: '云函数失败', icon: 'none' }) })
  },

  reject(e) {
    cloudApi.reviewJoinRequest({ request_id: e.currentTarget.dataset.id, action: 'rejected' }).then(res => {
      wx.showToast({ title: res.ok ? '已拒绝' : '操作失败', icon: 'none' })
      this.loadRequests()
    }).catch(err => { console.error(err); wx.showToast({ title: '云函数失败', icon: 'none' }) })
  }
})
