const cloudApi = require('../../utils/cloudApi')
const app = getApp()

function money(value) {
  const n = Number(value || 0)
  if (Number.isNaN(n)) return '0.00'
  return n.toFixed(2)
}

function ym(dateStr) {
  if (!dateStr) return ''
  return String(dateStr).slice(0, 7)
}

function addMonth(monthStr, delta) {
  const parts = String(monthStr || '').split('-')
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(monthStr) {
  const [y, m] = String(monthStr || '').split('-')
  return `${y}年${Number(m)}月`
}

function todayMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function itemIcon(name) {
  const text = String(name || '')
  if (text.indexOf('尿不湿') >= 0 || text.indexOf('纸尿裤') >= 0) return '🧷'
  if (text.indexOf('奶') >= 0) return '🍼'
  if (text.indexOf('湿巾') >= 0 || text.indexOf('纸巾') >= 0) return '🧻'
  if (text.indexOf('辅食') >= 0 || text.indexOf('米粉') >= 0) return '🥣'
  if (text.indexOf('玩具') >= 0) return '🧸'
  return '📦'
}

function roleText(role) {
  if (role === 'parent') return '父母'
  if (role === 'caregiver') return '育儿嫂'
  if (role === 'family') return '家人'
  return '访客'
}

function currentSpaceId() {
  return app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
}

function getFormConfig(type) {
  const base = [
    { key: 'value', label: '内容/数值', placeholder: '请输入记录内容' },
    { key: 'unit', label: '单位', placeholder: '例如：分钟 / 次 / ml' },
    { key: 'recordedAt', label: '记录时间', placeholder: '2026-05-23 08:30' },
    { key: 'recorder', label: '记录人', placeholder: '妈妈 / 王阿姨' },
    { key: 'note', label: '备注', placeholder: '补充说明', textarea: true }
  ]
  const configs = {
    '喝奶': { title: '记录喝奶', fields: [
      { key: 'amount', label: '奶量', placeholder: '例如：120', unit: 'ml' },
      { key: 'recordedAt', label: '喝奶时间', placeholder: '2026-05-23 08:30' },
      { key: 'recorder', label: '记录人', placeholder: '妈妈 / 王阿姨' },
      { key: 'note', label: '备注', placeholder: '例如：喝完有点吐奶', textarea: true }
    ], valueKey: 'amount', defaultUnit: 'ml' },
    '睡眠': { title: '记录睡眠', fields: [
      { key: 'startTime', label: '开始时间', placeholder: '2026-05-23 10:00' },
      { key: 'endTime', label: '结束时间', placeholder: '2026-05-23 11:30' },
      { key: 'duration', label: '睡眠时长', placeholder: '例如：90', unit: '分钟' },
      { key: 'recorder', label: '记录人', placeholder: '妈妈 / 王阿姨' },
      { key: 'note', label: '备注', placeholder: '例如：醒来后精神很好', textarea: true }
    ], valueKey: 'duration', defaultUnit: '分钟' },
    '排便': { title: '记录排便', fields: [
      { key: 'status', label: '状态', placeholder: '正常 / 偏稀 / 偏干' },
      { key: 'color', label: '颜色', placeholder: '例如：黄色' },
      { key: 'recordedAt', label: '记录时间', placeholder: '2026-05-23 09:20' },
      { key: 'recorder', label: '记录人', placeholder: '妈妈 / 王阿姨' },
      { key: 'note', label: '备注', placeholder: '其他情况', textarea: true }
    ], valueKey: 'status', defaultUnit: '' },
    '出去玩': { title: '记录出去玩', fields: [
      { key: 'place', label: '地点', placeholder: '例如：小区花园' },
      { key: 'duration', label: '时长', placeholder: '例如：40', unit: '分钟' },
      { key: 'withWhom', label: '同行人', placeholder: '例如：妈妈' },
      { key: 'recordedAt', label: '记录时间', placeholder: '2026-05-23 15:30' },
      { key: 'note', label: '备注', placeholder: '例如：晒太阳，精神很好', textarea: true }
    ], valueKey: 'duration', defaultUnit: '分钟' },
    '学习': { title: '记录学习', fields: [
      { key: 'content', label: '学习内容', placeholder: '例如：动物绘本 / 早教课 / 音乐' },
      { key: 'duration', label: '时长', placeholder: '例如：30', unit: '分钟' },
      { key: 'recordedAt', label: '记录时间', placeholder: '2026-05-23 16:00' },
      { key: 'recorder', label: '记录人', placeholder: '妈妈 / 王阿姨' },
      { key: 'note', label: '备注', placeholder: '例如：今天对动物卡片很感兴趣', textarea: true }
    ], valueKey: 'duration', defaultUnit: '分钟' },
    '默认': { title: '新增记录', fields: base, valueKey: 'value', defaultUnit: '' }
  }
  return configs[type] || configs['默认']
}

Page({
  data: {
    babyName: '宝宝',
    currentRole: 'parent',
    roleText: '父母',
    canViewExpense: true,
    selectedMonth: todayMonth(),
    selectedMonthLabel: monthLabel(todayMonth()),
    currentMonth: todayMonth(),
    monthNavState: 'current',
    monthExpense: '0.00',
    stockValue: '0.00',
    purchaseCount: 0,
    expenseByItem: [],
    visiblePurchaseRecords: [],
    careTypes: [
      { icon: '🍼', name: '喝奶', desc: '奶量 / 时间' },
      { icon: '😴', name: '睡眠', desc: '开始 / 结束 / 时长' },
      { icon: '💩', name: '排便', desc: '状态 / 颜色' },
      { icon: '🧷', name: '换尿布', desc: '次数 / 备注' },
      { icon: '🥣', name: '辅食', desc: '种类 / 克数' },
      { icon: '🛁', name: '洗澡', desc: '时间 / 备注' },
      { icon: '☀️', name: '晒太阳', desc: '时长 / 地点' },
      { icon: '🧸', name: '出去玩', desc: '地点 / 同行人 / 时长' },
      { icon: '📚', name: '学习', desc: '内容 / 时长' },
      { icon: '➕', name: '自定义', desc: '父母自定义类型' }
    ],
    supplies: [],
    purchaseRecords: [],
    records: [],
    careFormVisible: false,
    customTypeVisible: false,
    supplyFormVisible: false,
    purchaseFormVisible: false,
    savingCare: false,
    savingSupply: false,
    savingPurchase: false,
    activeCareType: '',
    activeCareIcon: '',
    activeFormConfig: {},
    dynamicForm: {},
    customCareType: { name: '', icon: '⭐', unit: '分钟' },
    supplyForm: { name: '', icon: '📦', quantity: '', unit: '', unitPrice: '', stockValue: '', estimatedDays: '', status: '' },
    purchaseForm: { itemName: '', quantity: '', unit: '', unitPrice: '', totalPrice: '', buyerName: '', purchaseDate: todayMonth() + '-01', note: '' }
  },

  onLoad() {
    this.syncRoleAndSpace()
  },

  onShow() {
    this.syncRoleAndSpace()
  },

  syncRoleAndSpace() {
    const role = app.globalData.currentRole || 'parent'
    this.setData({ babyName: app.globalData.babyName || '宝宝', currentRole: role, roleText: app.globalData.roleText || '父母', canViewExpense: role === 'parent' })
    this.recalculateExpenseStats()
    const spaceId = currentSpaceId()
    cloudApi.getMyRole({ space_id: spaceId }).then(res => {
      if (res && res.ok && !res.need_join) {
        const nextRole = res.role || 'family'
        const memberSpaceId = res.member && res.member.space_id
        if (!app.globalData.currentSpaceId && memberSpaceId) {
          app.globalData.currentSpaceId = memberSpaceId
          wx.setStorageSync('currentSpaceId', memberSpaceId)
        }
        app.globalData.currentRole = nextRole
        app.globalData.currentSide = res.side || 'both'
        app.globalData.currentRelation = res.relation || (res.member && res.member.relation) || roleText(nextRole)
        app.globalData.roleText = roleText(nextRole)
        app.globalData.memberAvatarUrl = res.member && res.member.avatar_url ? res.member.avatar_url : ''
        this.setData({ currentRole: nextRole, roleText: app.globalData.roleText, canViewExpense: nextRole === 'parent' })
      }
      if (spaceId) {
        cloudApi.getCurrentSpace({ space_id: spaceId }).then(spaceRes => {
          if (spaceRes.ok && spaceRes.space) {
            const babyName = spaceRes.space.baby_name || '宝宝'
            app.globalData.babyName = babyName
            this.setData({ babyName })
          }
        }).catch(() => {})
      }
      this.loadCareData()
    }).catch(err => {
      console.warn('同步身份失败', err)
      this.loadCareData()
    })
  },

  loadCareData() {
    const spaceId = currentSpaceId()
    if (!spaceId) return
    cloudApi.listCareRecords({ space_id: spaceId }).then(res => {
      if (res.ok) {
        const records = (res.records || []).map(item => ({ id: item._id, time: String(item.recorded_at || '').slice(11, 16) || '刚刚', type: item.type, icon: item.icon || '🍼', detail: item.note || `${item.value || ''} ${item.unit || ''}`, recorder: item.recorded_by_name || '当前用户', createdAt: '云端记录' }))
        this.setData({ records })
      }
    }).catch(err => console.warn('读取照护记录失败', err))

    cloudApi.listSupplies({ space_id: spaceId }).then(res => {
      if (res.ok) {
        const supplies = (res.supplies || []).map(item => ({ id: item._id, icon: item.icon || itemIcon(item.name), name: item.name, stock: `${item.current_quantity || 0} ${item.unit || ''}`, unitPrice: money(item.unit_price || 0), stockValue: money(item.stock_value || 0), days: item.estimated_days ? `预计 ${item.estimated_days} 天` : '未设置', status: item.status || '正常', isDemo: false }))
        this.setData({ supplies })
        this.recalculateExpenseStats()
      }
    }).catch(err => console.warn('读取库存失败', err))

    cloudApi.listPurchaseRecords({ space_id: spaceId }).then(res => {
      if (res.ok) {
        const purchaseRecords = (res.records || []).map(item => ({ id: item._id, icon: itemIcon(item.item_name), date: item.purchase_date || '', dateLabel: String(item.purchase_date || '').slice(5), item: item.item_name, amount: `${item.quantity || 0} ${item.unit || ''}`, price: `¥${money(item.total_price || 0)}`, buyer: item.buyer_name || '' }))
        this.setData({ purchaseRecords })
        this.recalculateExpenseStats()
      }
    }).catch(err => console.warn('读取购买记录失败', err))
  },

  getMonthNavState(month) {
    if (month < this.data.currentMonth) return 'prev'
    if (month > this.data.currentMonth) return 'next'
    return 'current'
  },
  prevMonth() { this.changeMonth(addMonth(this.data.selectedMonth, -1)) },
  nextMonth() { this.changeMonth(addMonth(this.data.selectedMonth, 1)) },
  backToCurrentMonth() { this.changeMonth(this.data.currentMonth) },
  changeMonth(selectedMonth) {
    this.setData({ selectedMonth, selectedMonthLabel: monthLabel(selectedMonth), monthNavState: this.getMonthNavState(selectedMonth) })
    this.recalculateExpenseStats()
  },

  recalculateExpenseStats() {
    const realSupplies = this.data.supplies.filter(item => !item.isDemo)
    const stockValue = realSupplies.reduce((sum, item) => sum + Number(item.stockValue || 0), 0)
    const visiblePurchaseRecords = this.data.purchaseRecords.filter(item => ym(item.date) === this.data.selectedMonth)
    const monthExpense = visiblePurchaseRecords.reduce((sum, item) => sum + Number(String(item.price || '0').replace('¥', '')), 0)
    const map = {}
    visiblePurchaseRecords.forEach(item => {
      const raw = String(item.price || '0').replace('¥', '')
      map[item.item] = (map[item.item] || 0) + Number(raw || 0)
    })
    this.setData({ stockValue: money(stockValue), monthExpense: money(monthExpense), purchaseCount: visiblePurchaseRecords.length, visiblePurchaseRecords, expenseByItem: Object.keys(map).map(name => ({ name, amount: money(map[name]) })) })
  },

  openCareForm(e) {
    if (this.data.currentRole === 'family') { wx.showToast({ title: '家人端不可查看照护记录', icon: 'none' }); return }
    const name = e.currentTarget.dataset.name
    if (name === '自定义') { this.setData({ customTypeVisible: true }); return }
    const item = this.data.careTypes.find(x => x.name === name) || {}
    const config = getFormConfig(name)
    const form = {}
    config.fields.forEach(field => { form[field.key] = field.key === 'recorder' ? (this.data.currentRole === 'caregiver' ? '王阿姨' : '妈妈') : '' })
    this.setData({ careFormVisible: true, activeCareType: name, activeCareIcon: item.icon || '⭐', activeFormConfig: config, dynamicForm: form })
  },
  closeCareForm() { this.setData({ careFormVisible: false }) },
  onDynamicInput(e) { this.setData({ [`dynamicForm.${e.currentTarget.dataset.field}`]: e.detail.value }) },
  buildDetail(type, form) {
    if (type === '喝奶') return `${form.amount || ''} ml${form.note ? ' · ' + form.note : ''}`
    if (type === '睡眠') return `${form.duration || ''} 分钟 · ${form.startTime || ''} - ${form.endTime || ''}`
    if (type === '排便') return `${form.status || ''} · ${form.color || ''}${form.note ? ' · ' + form.note : ''}`
    if (type === '出去玩') return `${form.place || ''} · ${form.duration || ''} 分钟 · 同行：${form.withWhom || ''}`
    if (type === '学习') return `${form.content || ''} · ${form.duration || ''} 分钟`
    return `${form.value || ''} ${form.unit || ''}${form.note ? ' · ' + form.note : ''}`
  },
  saveCareRecord() {
    const type = this.data.activeCareType
    const config = this.data.activeFormConfig
    const form = this.data.dynamicForm
    const value = form[config.valueKey] || ''
    const unit = config.defaultUnit || form.unit || ''
    const note = this.buildDetail(type, form)
    const recorder = form.recorder || app.globalData.currentRelation || (this.data.currentRole === 'caregiver' ? '育儿嫂' : '妈妈')
    const recordedAt = form.recordedAt || form.startTime || new Date().toISOString()
    const spaceId = currentSpaceId()
    if (!spaceId) { wx.showToast({ title: '请先创建或加入小院', icon: 'none' }); return }
    if (this.data.savingCare) return
    this.setData({ savingCare: true })
    cloudApi.createCareRecord({ space_id: spaceId, type, icon: this.data.activeCareIcon, value, unit, note, recorded_by_name: recorder, recorded_at: recordedAt, extra_fields: form }).then(res => {
      if (!res.ok) { wx.showToast({ title: res.message || '保存失败', icon: 'none' }); return }
      const newRecord = { id: res.record_id, time: String(recordedAt).slice(11, 16) || '刚刚', type, icon: this.data.activeCareIcon, detail: note, recorder, createdAt: '刚刚' }
      this.setData({ careFormVisible: false, records: [newRecord, ...this.data.records] })
      wx.showToast({ title: '照护记录已保存', icon: 'success' })
    }).catch(() => wx.showToast({ title: '云函数保存失败', icon: 'none' })).finally(() => {
      this.setData({ savingCare: false })
    })
  },

  closeCustomType() { this.setData({ customTypeVisible: false }) },
  onCustomTypeInput(e) { this.setData({ [`customCareType.${e.currentTarget.dataset.field}`]: e.detail.value }) },
  saveCustomType() {
    const custom = this.data.customCareType
    if (!custom.name) { wx.showToast({ title: '请填写类型名称', icon: 'none' }); return }
    const list = this.data.careTypes.slice()
    list.splice(list.length - 1, 0, { icon: custom.icon || '⭐', name: custom.name, desc: `默认单位：${custom.unit || '次'}` })
    this.setData({ careTypes: list, customTypeVisible: false, customCareType: { name: '', icon: '⭐', unit: '分钟' } })
  },

  openSupplyForm(e) { if (this.data.currentRole === 'family') return; this.setData({ supplyFormVisible: true, 'supplyForm.name': e.currentTarget.dataset.name || '' }) },
  closeSupplyForm() { this.setData({ supplyFormVisible: false }) },
  onSupplyInput(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    const updates = { [`supplyForm.${field}`]: value }
    if (field === 'quantity' || field === 'unitPrice') {
      const quantity = Number(field === 'quantity' ? value : this.data.supplyForm.quantity)
      const unitPrice = Number(field === 'unitPrice' ? value : this.data.supplyForm.unitPrice)
      if (!Number.isNaN(quantity) && !Number.isNaN(unitPrice)) updates['supplyForm.stockValue'] = money(quantity * unitPrice)
    }
    this.setData(updates)
  },
  saveSupply() {
    const form = this.data.supplyForm
    if (!form.name) { wx.showToast({ title: '请填写物品名称', icon: 'none' }); return }
    const stockValue = money(Number(form.quantity || 0) * Number(form.unitPrice || 0))
    const spaceId = currentSpaceId()
    if (!spaceId) { wx.showToast({ title: '请先创建或加入小院', icon: 'none' }); return }
    if (this.data.savingSupply) return
    this.setData({ savingSupply: true })
    cloudApi.createSupply({ space_id: spaceId, name: form.name, icon: form.icon || itemIcon(form.name), current_quantity: Number(form.quantity || 0), unit: form.unit, unit_price: Number(form.unitPrice || 0), stock_value: Number(stockValue || 0), estimated_days: form.estimatedDays, status: form.status }).then(res => {
      if (!res.ok) { wx.showToast({ title: '保存失败', icon: 'none' }); return }
      const item = { id: res.supply_id || Date.now(), icon: form.icon || itemIcon(form.name), name: form.name, stock: `${form.quantity} ${form.unit}`, unitPrice: money(form.unitPrice), stockValue, days: form.estimatedDays ? `预计 ${form.estimatedDays} 天` : '未设置', status: form.status || '正常', isDemo: false }
      const realSupplies = this.data.supplies.filter(x => !x.isDemo)
      this.setData({ supplyFormVisible: false, supplies: [item, ...realSupplies] })
      this.recalculateExpenseStats()
    }).catch(() => wx.showToast({ title: '云函数保存失败', icon: 'none' })).finally(() => {
      this.setData({ savingSupply: false })
    })
  },
  deleteSupply(e) { this.deleteByCloud('deleteSupply', 'supply_id', e.currentTarget.dataset.id, 'supplies') },

  openPurchaseForm() { if (this.data.currentRole !== 'parent') return; this.setData({ purchaseFormVisible: true }) },
  closePurchaseForm() { this.setData({ purchaseFormVisible: false }) },
  onPurchaseInput(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    const updates = { [`purchaseForm.${field}`]: value }
    if (field === 'quantity' || field === 'unitPrice') {
      const quantity = Number(field === 'quantity' ? value : this.data.purchaseForm.quantity)
      const unitPrice = Number(field === 'unitPrice' ? value : this.data.purchaseForm.unitPrice)
      if (!Number.isNaN(quantity) && !Number.isNaN(unitPrice)) updates['purchaseForm.totalPrice'] = money(quantity * unitPrice)
    }
    this.setData(updates)
  },
  savePurchaseRecord() {
    const form = this.data.purchaseForm
    if (!form.itemName) { wx.showToast({ title: '请填写物品名称', icon: 'none' }); return }
    const spaceId = currentSpaceId()
    if (!spaceId) { wx.showToast({ title: '请先创建或加入小院', icon: 'none' }); return }
    if (this.data.savingPurchase) return
    this.setData({ savingPurchase: true })
    cloudApi.createPurchaseRecord({ space_id: spaceId, item_name: form.itemName, quantity: Number(form.quantity || 0), unit: form.unit, unit_price: Number(form.unitPrice || 0), total_price: Number(form.totalPrice || 0), buyer_name: form.buyerName, purchase_date: form.purchaseDate, note: form.note }).then(res => {
      if (!res.ok) { wx.showToast({ title: '保存失败', icon: 'none' }); return }
      const record = { id: res.purchase_id, icon: itemIcon(form.itemName), date: form.purchaseDate, dateLabel: String(form.purchaseDate || '').slice(5), item: form.itemName, amount: `${form.quantity} ${form.unit}`, price: `¥${form.totalPrice}`, buyer: form.buyerName }
      this.setData({ purchaseFormVisible: false, purchaseRecords: [record, ...this.data.purchaseRecords], selectedMonth: ym(form.purchaseDate), selectedMonthLabel: monthLabel(ym(form.purchaseDate)), monthNavState: this.getMonthNavState(ym(form.purchaseDate)) })
      this.recalculateExpenseStats()
    }).catch(() => wx.showToast({ title: '云函数保存失败', icon: 'none' })).finally(() => {
      this.setData({ savingPurchase: false })
    })
  },
  deleteCareRecord(e) { this.deleteByCloud('deleteCareRecord', 'record_id', e.currentTarget.dataset.id, 'records') },
  deletePurchaseRecord(e) { this.deleteByCloud('deletePurchaseRecord', 'purchase_id', e.currentTarget.dataset.id, 'purchaseRecords') },
  deleteByCloud(fnName, idKey, id, listKey) {
    if (!id) { wx.showToast({ title: '这条记录暂时无法删除', icon: 'none' }); return }
    wx.showModal({ title: '确认删除', content: '删除后不可恢复，确定要删除吗？', confirmText: '删除', confirmColor: '#D94F3D', success: modal => {
      if (!modal.confirm) return
      const spaceId = currentSpaceId()
      if (!spaceId) { wx.showToast({ title: '请先创建或加入小院', icon: 'none' }); return }
      cloudApi[fnName]({ space_id: spaceId, [idKey]: id }).then(res => {
        if (!res.ok) { wx.showToast({ title: res.message || '删除失败', icon: 'none' }); return }
        this.setData({ [listKey]: this.data[listKey].filter(item => item.id !== id) })
        this.recalculateExpenseStats()
        wx.showToast({ title: '已删除', icon: 'success' })
      }).catch(() => wx.showToast({ title: '删除失败，请先部署删除云函数', icon: 'none' }))
    } })
  }
})
