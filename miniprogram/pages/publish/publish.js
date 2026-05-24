const cloudApi = require('../../utils/cloudApi')
const app = getApp()

function roleText(role) {
  if (role === 'parent') return '父母'
  if (role === 'caregiver') return '育儿嫂'
  if (role === 'family') return '家人'
  return '访客'
}

Page({
  data: {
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
    milestoneDate: '2026-05-20',
    syncToTimeline: true,
    mediaList: [],
    uploading: false,
    loading: false
  },

  onLoad(options) {
    if (options && options.type === 'milestone') {
      this.setData({ selectedType: 'milestone', syncToTimeline: true })
    }
  },

  onShow() {
    this.syncRoleAndSpace()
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
      app.globalData.roleText = roleText(app.globalData.currentRole)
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

  async chooseMedia() {
    try {
      const chooseRes = await wx.chooseMedia({
        count: 9,
        mediaType: ['image', 'video'],
        sourceType: ['album', 'camera'],
        maxDuration: 60
      })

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
    this.syncRoleAndSpace().then(() => this.doSubmitPost())
  },

  doSubmitPost() {
    const role = app.globalData.currentRole || 'visitor'
    if (role !== 'parent') {
      wx.showToast({ title: '只有父母可以发布动态', icon: 'none' })
      return
    }

    const isMilestone = this.data.selectedType === 'milestone'
    const title = isMilestone ? this.data.milestoneTitle : '可颂的新动态'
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
      visibility: this.data.selectedVisibility,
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
