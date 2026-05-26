const cloudApi = require('../../utils/cloudApi')
const app = getApp()

function guessSide(label) {
  const parentLabels = ['爸爸', '妈妈']
  const fatherSide = ['爷爷', '奶奶', '叔叔', '姑姑', '伯伯', '伯母', '太奶奶', '太爷爷']
  const motherSide = ['外公', '外婆', '舅舅', '小姨', '姨妈', '姨姨', '太姥姥', '太姥爷']
  if (parentLabels.includes(label)) return 'both'
  if (label === '育儿嫂') return 'caregiver'
  if (fatherSide.includes(label)) return 'father'
  if (motherSide.includes(label)) return 'mother'
  return 'both'
}

function roleByRelation(label) {
  if (label === '爸爸' || label === '妈妈') return 'parent'
  if (label === '育儿嫂') return 'caregiver'
  return 'family'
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
    spaceId: '',
    inviteCode: '',
    foundBabyName: '',
    babyName: '宝宝',
    relations: [
      { key: 'father', label: '爸爸', type: '父母管理员' },
      { key: 'mother', label: '妈妈', type: '父母管理员' },
      { key: 'grandpa', label: '爷爷', type: '家人' },
      { key: 'grandma', label: '奶奶', type: '家人' },
      { key: 'waigong', label: '外公', type: '家人' },
      { key: 'waipo', label: '外婆', type: '家人' },
      { key: 'uncle_m', label: '舅舅', type: '家人' },
      { key: 'aunt_m', label: '小姨', type: '家人' },
      { key: 'uncle_f', label: '叔叔', type: '家人' },
      { key: 'aunt_f', label: '姑姑', type: '家人' },
      { key: 'greatgrandma', label: '太奶奶', type: '家人' },
      { key: 'nanny', label: '育儿嫂', type: '照护记录员' },
      { key: 'custom', label: '自定义', type: '家人' }
    ],
    sideOptions: [
      { key: 'both', label: '双方家庭' },
      { key: 'father', label: '爸爸家' },
      { key: 'mother', label: '妈妈家' },
      { key: 'caregiver', label: '照护者' }
    ],
    selected: { key: 'waipo', label: '外婆', type: '家人', role_requested: 'family', suggested_side: 'mother', suggested_side_text: '妈妈家' },
    customRelation: '',
    selectedSide: 'mother'
  },

  onLoad(options) {
    const spaceId = (options && options.space_id) || wx.getStorageSync('currentSpaceId') || ''
    const inviteCode = (options && options.invite_code) || ''
    this.setData({ babyName: app.globalData.babyName || '宝宝' })
    if (inviteCode) this.setData({ inviteCode })
    if (spaceId) {
      app.globalData.currentSpaceId = spaceId
      wx.setStorageSync('currentSpaceId', spaceId)
      this.setData({ spaceId })
      this.loadSpaceName(spaceId)
    }
  },

  loadSpaceName(spaceId) {
    cloudApi.getCurrentSpace({ space_id: spaceId }).then(res => {
      if (res.ok && res.space) {
        const babyName = res.space.baby_name || '宝宝'
        app.globalData.babyName = babyName
        this.setData({ babyName, foundBabyName: babyName, inviteCode: res.space.invite_code || '' })
      }
    }).catch(() => {})
  },

  onInviteCodeInput(e) { this.setData({ inviteCode: e.detail.value }) },

  findSpaceByCode() {
    if (!this.data.inviteCode) { wx.showToast({ title: '请输入邀请码', icon: 'none' }); return }
    cloudApi.findSpaceByInviteCode({ invite_code: this.data.inviteCode }).then(res => {
      if (!res.ok) { wx.showToast({ title: res.message || '邀请码错误', icon: 'none' }); return }
      app.globalData.currentSpaceId = res.space_id
      app.globalData.babyName = res.baby_name
      app.globalData.babyBirthday = res.birthday
      wx.setStorageSync('currentSpaceId', res.space_id)
      this.setData({ spaceId: res.space_id, babyName: res.baby_name || '宝宝', foundBabyName: res.baby_name || '宝宝' })
      wx.showToast({ title: `已找到${res.baby_name || '宝宝'}的小院`, icon: 'success' })
    }).catch(err => { console.error(err); wx.showToast({ title: '查询失败', icon: 'none' }) })
  },

  selectRelation(e) {
    const relation = this.data.relations.find(item => item.key === e.currentTarget.dataset.key)
    const role = roleByRelation(relation.label)
    const side = guessSide(relation.label)
    this.setData({ selected: { ...relation, role_requested: role, suggested_side: side, suggested_side_text: sideText(side, role) }, selectedSide: side })
  },

  onCustomInput(e) {
    const value = e.detail.value
    const role = roleByRelation(value)
    const side = guessSide(value)
    this.setData({ customRelation: value, selected: { key: 'custom', label: value || '自定义身份', type: role === 'parent' ? '父母管理员' : '家人', role_requested: role, suggested_side: side, suggested_side_text: sideText(side, role) }, selectedSide: side })
  },

  chooseSide(e) {
    const side = e.currentTarget.dataset.side
    const role = this.data.selected.role_requested
    this.setData({ selectedSide: side, 'selected.suggested_side': side, 'selected.suggested_side_text': sideText(side, role) })
  },

  confirmJoin() {
    const selected = this.data.selected
    const spaceId = this.data.spaceId || app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) { wx.showToast({ title: '请先输入邀请码并确认小院', icon: 'none' }); return }
    cloudApi.submitJoinRequest({ space_id: spaceId, invite_code: this.data.inviteCode, relation: selected.label, role_requested: selected.role_requested, suggested_side: this.data.selectedSide, suggested_side_text: sideText(this.data.selectedSide, selected.role_requested) }).then(res => {
      if (!res.ok) { wx.showToast({ title: res.message || '提交失败', icon: 'none' }); return }
      wx.showModal({
        title: res.already_pending ? '已提交过申请' : '已提交加入申请',
        content: selected.role_requested === 'parent' ? '已申请成为父母管理员，等待已有父母确认后即可使用完整权限。' : (res.message || '身份卡已生成，等待父母确认后即可加入宝宝小院。'),
        showCancel: false,
        success: () => wx.reLaunch({ url: '/pages/setup/setup' })
      })
    }).catch(err => { console.error(err); wx.showToast({ title: '云函数失败', icon: 'none' }) })
  }
})
