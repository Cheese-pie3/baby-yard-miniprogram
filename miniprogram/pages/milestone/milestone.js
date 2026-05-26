const cloudApi = require('../../utils/cloudApi')
const app = getApp()

function visibilityText(value) {
  if (value === 'father') return '\u7238\u7238\u5bb6\u53ef\u89c1'
  if (value === 'mother') return '\u5988\u5988\u5bb6\u53ef\u89c1'
  if (value === 'parents_only') return '\u4ec5\u7236\u6bcd\u53ef\u89c1'
  return '\u53cc\u65b9\u5bb6\u5ead\u53ef\u89c1'
}

Page({
  data: {
    babyName: '宝宝',
    milestones: [],
    loading: false,
    isEmpty: false
  },

  onShow() {
    this.loadBabyName()
    this.loadMilestones()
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

  formatDate(value) {
    if (!value) return '\u672a\u8bbe\u7f6e\u65e5\u671f'
    return String(value).replace(/-/g, '.')
  },

  loadMilestones() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) {
      this.setData({ milestones: [], isEmpty: true })
      return
    }

    this.setData({ loading: true })
    cloudApi.listPosts({ space_id: spaceId, onlyTimeline: false }).then(res => {
      this.setData({ loading: false })
      if (!res.ok) {
        this.setData({ milestones: [], isEmpty: true })
        return
      }

      const milestones = (res.posts || [])
        .filter(item => item.type === 'milestone')
        .map(item => {
          const mediaFiles = item.media_files || []
          const firstMedia = mediaFiles[0] || {}
          return {
            id: item._id,
            icon: firstMedia.type === 'video' ? '\u{1F3A5}' : '\u{1F4F7}',
            title: item.title || '\u65b0\u7eaa\u5ff5',
            date: this.formatDate(item.milestone_date || item.created_at_text),
            desc: item.content || '\u8fd9\u4e00\u5929\u88ab\u8bb0\u5f55\u4e0b\u6765\u4e86\u3002',
            status: '\u5df2\u8bb0\u5f55',
            mediaType: firstMedia.type || (mediaFiles.length ? 'image' : 'none'),
            mediaUrl: firstMedia.url || firstMedia.file_id || '',
            coverUrl: firstMedia.cover_url || firstMedia.cover || firstMedia.url || firstMedia.file_id || '',
            visibility: item.visibility_text || visibilityText(item.visibility),
            isDemo: false,
            done: true
          }
        })

      if (milestones.length) {
        this.setData({ milestones, isEmpty: false })
      } else {
        this.setData({ milestones: [], isEmpty: true })
      }
    }).catch(err => {
      console.error(err)
      this.setData({ loading: false, milestones: [], isEmpty: true })
    })
  },

  addMilestone() {
    wx.navigateTo({ url: '/pages/publish/publish?type=milestone' })
  }
})
