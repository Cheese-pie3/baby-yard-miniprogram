const cloudApi = require('../../utils/cloudApi')
const app = getApp()
const MAX_MEDIA_COUNT = 9
const MAX_VIDEO_SIZE_MB = 50
const MAX_VIDEO_SIZE = MAX_VIDEO_SIZE_MB * 1024 * 1024

function roleText(role) {
  if (role === 'parent') return '父母'
  if (role === 'caregiver') return '育儿嫂'
  if (role === 'family') return '家人'
  return '访客'
}

function formatDate(date) {
  const y = date.getFullYear()
  const m = `${date.getMonth() + 1}`.padStart(2, '0')
  const d = `${date.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatFileSize(bytes) {
  const size = Number(bytes || 0)
  if (!size) return '未知大小'
  if (size >= 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1)}MB`
  return `${Math.ceil(size / 1024)}KB`
}

Page({
  data: {
    babyName: '宝宝',
    publishTypes: [
      { key: 'daily', label: '普通动态', desc: '照片、视频、日常分享' },
      { key: 'milestone', label: '纪念事件', desc: '第一次叫爸爸妈妈、翻身、走路等重要时刻' }
    ],
    selectedType: 'daily',
    commentOptions: [
      { key: 'open', label: '允许评论' },
      { key: 'closed', label: '关闭评论' },
      { key: 'parents_only', label: '仅父母评论' }
    ],
    selectedComment: 'open',
    visibilityOptions: [
      { key: 'all', label: '双方家庭', desc: '双方家庭都能看，评论也互相可见' },
      { key: 'father', label: '爸爸家', desc: '只有父母和爸爸家能看' },
      { key: 'mother', label: '妈妈家', desc: '只有父母和妈妈家能看' },
      { key: 'parents_only', label: '仅父母', desc: '只有爸爸妈妈可见' }
    ],
    selectedVisibility: 'all',
    content: '',
    milestoneTitle: '第一次叫妈妈',
    milestoneDate: formatDate(new Date()),
    syncToTimeline: true,
    mediaList: [],
    uploading: false,
    loading: false,
    currentRole: 'visitor'
  },

  onLoad(options) {
    if (options && options.type === 'milestone') {
      this.setData({ selectedType: 'milestone', syncToTimeline: true })
    }
  },

  onShow() {
    this.syncRoleAndSpace().then(() => {
      this.loadBabyName()
      this.applyRoleDefaults()
    })
  },

  loadBabyName() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    this.setData({ babyName: app.globalData.babyName || '宝宝' })
    if (!spaceId) return
    cloudApi.getCurrentSpace({ space_id: spaceId }).then(res => {
      if (!res.ok || !res.space) return
      const babyName = res.space.baby_name || '宝宝'
      app.globalData.babyName = babyName
      this.setData({ babyName })
    }).catch(err => console.warn('读取宝宝信息失败', err))
  },

  syncRoleAndSpace() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    return cloudApi.getMyRole({ space_id: spaceId }).then(res => {
      if (!res || !res.ok || res.need_join) return res
      const memberSpaceId = res.member && res.member.space_id
      if (!app.globalData.currentSpaceId && memberSpaceId) {
        app.globalData.currentSpaceId = memberSpaceId
        wx.setStorageSync('currentSpaceId', memberSpaceId)
      }
      app.globalData.currentRole = res.role || 'family'
      app.globalData.currentSide = res.side || 'both'
      app.globalData.currentRelation = res.relation || (res.member && res.member.relation) || roleText(app.globalData.currentRole)
      app.globalData.roleText = roleText(app.globalData.currentRole)
      app.globalData.memberAvatarUrl = res.member && res.member.avatar_url ? res.member.avatar_url : ''
      this.setData({ currentRole: app.globalData.currentRole })
      return res
    }).catch(err => {
      console.warn('同步身份失败', err)
      return null
    })
  },

  chooseType(e) {
    const selectedType = e.currentTarget.dataset.key
    this.setData({
      selectedType,
      syncToTimeline: selectedType === 'milestone' ? true : this.data.syncToTimeline
    })
  },

  chooseComment(e) { this.setData({ selectedComment: e.currentTarget.dataset.key }) },
  chooseVisibility(e) { this.setData({ selectedVisibility: e.currentTarget.dataset.key }) },
  onInput(e) { this.setData({ content: e.detail.value }) },
  onMilestoneTitleInput(e) { this.setData({ milestoneTitle: e.detail.value }) },
  bindDateChange(e) { this.setData({ milestoneDate: e.detail.value }) },
  switchSync(e) { this.setData({ syncToTimeline: e.detail.value }) },

  applyRoleDefaults() {
    const role = app.globalData.currentRole || 'visitor'
    if (role === 'family') {
      const side = app.globalData.currentSide || 'both'
      const visibility = side === 'father' || side === 'mother' ? side : 'all'
      this.setData({
        selectedType: 'daily',
        selectedVisibility: visibility,
        publishTypes: [{ key: 'daily', label: '普通动态', desc: '照片、视频、日常分享' }]
      })
    } else {
      this.setData({
        publishTypes: [
          { key: 'daily', label: '普通动态', desc: '照片、视频、日常分享' },
          { key: 'milestone', label: '纪念事件', desc: '第一次叫爸爸妈妈、翻身、走路等重要时刻' }
        ]
      })
    }
  },

  async chooseMedia() {
    try {
      const remainingCount = MAX_MEDIA_COUNT - this.data.mediaList.length
      if (remainingCount <= 0) {
        wx.showToast({ title: `最多上传 ${MAX_MEDIA_COUNT} 个媒体`, icon: 'none' })
        return
      }
      const chooseRes = await wx.chooseMedia({
        count: remainingCount,
        mediaType: ['image', 'video'],
        sourceType: ['album', 'camera'],
        maxDuration: 60
      })

      const oversizedVideo = (chooseRes.tempFiles || []).find(file => file.fileType === 'video' && Number(file.size || 0) > MAX_VIDEO_SIZE)
      if (oversizedVideo) {
        wx.showModal({
          title: '视频太大',
          content: `单个视频不能超过 ${MAX_VIDEO_SIZE_MB}MB，当前视频约 ${formatFileSize(oversizedVideo.size)}，请压缩后再上传。`,
          showCancel: false
        })
        return
      }

      this.setData({ uploading: true })
      wx.showLoading({ title: '上传中...' })

      const uploaded = []
      for (const file of chooseRes.tempFiles) {
        const ext = file.tempFilePath.split('.').pop() || (file.fileType === 'video' ? 'mp4' : 'jpg')
        const cloudPath = `baby-yard/${Date.now()}-${Math.floor(Math.random() * 100000)}.${ext}`
        const uploadRes = await wx.cloud.uploadFile({ cloudPath, filePath: file.tempFilePath })
        uploaded.push({
          file_id: uploadRes.fileID,
          type: file.fileType || 'image',
          tempFilePath: file.tempFilePath,
          previewUrl: file.tempFilePath,
          label: file.fileType === 'video' ? '视频' : '照片'
        })
      }

      this.setData({ mediaList: [...this.data.mediaList, ...uploaded], uploading: false })
      wx.hideLoading()
      wx.showToast({ title: '上传成功', icon: 'success' })
    } catch (err) {
      this.setData({ uploading: false })
      wx.hideLoading()
      console.error(err)
      wx.showToast({ title: '取消或上传失败', icon: 'none' })
    }
  },

  removeMedia(e) {
    const index = e.currentTarget.dataset.index
    const list = this.data.mediaList.slice()
    list.splice(index, 1)
    this.setData({ mediaList: list })
  },

  submitPost() {
    if (this.data.loading) return
    this.syncRoleAndSpace().then(() => this.doSubmitPost())
  },

  doSubmitPost() {
    if (this.data.loading) return
    const role = app.globalData.currentRole || 'visitor'
    if (role !== 'parent' && role !== 'family') {
      wx.showToast({ title: '当前身份不能发布动态', icon: 'none' })
      return
    }
    if (role !== 'parent' && this.data.selectedType === 'milestone') {
      wx.showToast({ title: '纪念事件由父母发布', icon: 'none' })
      return
    }

    const isMilestone = this.data.selectedType === 'milestone'
    const title = isMilestone ? this.data.milestoneTitle : `${this.data.babyName}的新动态`
    const content = this.data.content || (isMilestone ? '今天记录了一个新的纪念事件。' : '今天记录了一个新的成长瞬间。')
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) {
      wx.showToast({ title: '请先创建或加入小院', icon: 'none' })
      return
    }

    this.setData({ loading: true })

    cloudApi.createPost({
      space_id: spaceId,
      type: this.data.selectedType,
      title,
      content,
      milestone_date: isMilestone ? this.data.milestoneDate : null,
      media_files: this.data.mediaList.map(item => ({
        file_id: item.file_id,
        type: item.type,
        cover: item.type === 'video' ? item.file_id : ''
      })),
      visibility: role === 'family' ? (app.globalData.currentSide === 'father' || app.globalData.currentSide === 'mother' ? app.globalData.currentSide : 'all') : this.data.selectedVisibility,
      comment_setting: this.data.selectedComment,
      sync_to_timeline: isMilestone ? this.data.syncToTimeline : true
    }).then(res => {
      this.setData({ loading: false })
      if (!res.ok) {
        wx.showToast({ title: res.message || '发布失败', icon: 'none' })
        return
      }

      wx.showModal({
        title: '发布成功',
        content: isMilestone ? '纪念事件已保存，可在纪念页和动态页查看。' : '普通动态已发布。',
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
