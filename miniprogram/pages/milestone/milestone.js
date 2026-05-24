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
    milestones: [],
    loading: false
  },

  onLoad() {
    this.showDemoMilestones()
  },

  onShow() {
    this.loadMilestones()
  },

  demoMilestones() {
    return [
      {
        id: 'demo_1',
        icon: '\u{1F3A5}',
        title: '\u7b2c\u4e00\u6b21\u53eb\u5988\u5988',
        date: '2026.05.20',
        desc: '\u8fd9\u662f\u793a\u4f8b\u7eaa\u5ff5\u3002\u5f53\u7236\u6bcd\u53d1\u5e03\u771f\u5b9e\u7eaa\u5ff5\u4e8b\u4ef6\u540e\uff0c\u8fd9\u91cc\u4f1a\u81ea\u52a8\u66ff\u6362\u4e3a\u771f\u5b9e\u5185\u5bb9\u3002',
        status: '\u793a\u4f8b',
        mediaType: 'video',
        visibility: '\u53cc\u65b9\u5bb6\u5ead\u53ef\u89c1',
        isDemo: true,
        done: false
      },
      {
        id: 'demo_2',
        icon: '\u2728',
        title: '\u7b2c\u4e00\u6b21\u7b11\u51fa\u58f0',
        date: '2026.05.08',
        desc: '\u793a\u4f8b\u7eaa\u5ff5\u5361\u7247\u4f1a\u4ee5\u6d45\u8272\u663e\u793a\uff0c\u4e0d\u4f5c\u4e3a\u771f\u5b9e\u6570\u636e\u3002',
        status: '\u793a\u4f8b',
        mediaType: 'image',
        visibility: '\u53cc\u65b9\u5bb6\u5ead\u53ef\u89c1',
        isDemo: true,
        done: false
      }
    ]
  },

  showDemoMilestones() {
    this.setData({ milestones: this.demoMilestones() })
  },

  formatDate(value) {
    if (!value) return '\u672a\u8bbe\u7f6e\u65e5\u671f'
    return String(value).replace(/-/g, '.')
  },

  loadMilestones() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) {
      this.showDemoMilestones()
      return
    }

    this.setData({ loading: true })
    cloudApi.listPosts({ space_id: spaceId, onlyTimeline: false }).then(res => {
      this.setData({ loading: false })
      if (!res.ok) {
        this.showDemoMilestones()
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
            visibility: item.visibility_text || visibilityText(item.visibility),
            isDemo: false,
            done: true
          }
        })

      if (milestones.length) {
        this.setData({ milestones })
      } else {
        this.showDemoMilestones()
      }
    }).catch(err => {
      console.error(err)
      this.setData({ loading: false })
      this.showDemoMilestones()
    })
  },

  addMilestone() {
    wx.navigateTo({ url: '/pages/publish/publish?type=milestone' })
  }
})
