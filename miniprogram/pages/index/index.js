const cloudApi = require('../../utils/cloudApi')
const roleUtil = require('../../utils/role')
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

function demoPost() {
  return {
    id: 'demo_home_1',
    title: '欢迎来到可颂的小院',
    time: '刚刚',
    visibility: '双方家庭可见',
    text: '这里会展示宝宝的成长动态、纪念事件、照片和家人的互动。',
    likes: 0,
    liked: false,
    likeText: '🤍 点赞',
    commentCount: 0,
    comments: [],
    hasMedia: false,
    isMilestone: false
  }
}

function formatComment(item) {
  return {
    id: item._id || item.id || `${Date.now()}`,
    nickname: item.nickname || item.relation || '家人',
    content: item.content || '',
    time: item.created_at_text || '刚刚'
  }
}

Page({
  data: {
    babyName: '可颂',
    days: 0,
    currentRole: 'parent',
    roleText: '父母',
    currentRelation: '',
    needJoin: false,
    summaryModeText: '示例数据',
    careSummary: [
      { icon: '🍼', label: '喝奶', value: '2 次', isDemo: true },
      { icon: '😴', label: '睡眠', value: '3.5 小时', isDemo: true },
      { icon: '🧸', label: '出去玩', value: '1 次', isDemo: true },
      { icon: '🧷', label: '尿不湿', value: '剩 34 片', isDemo: true }
    ],
    posts: [demoPost()],
    commentInputs: {}
  },

  onLoad(options) {
    if (options && options.space_id) {
      app.globalData.currentSpaceId = options.space_id
      wx.setStorageSync('currentSpaceId', options.space_id)
    }
  },

  onShow() {
    this.loadLocalBasics()
    this.initRole().then(() => {
      this.loadCurrentSpace()
      this.loadPosts()
      this.loadCareSummary()
    })
  },

  loadLocalBasics() {
    const birthday = app.globalData.babyBirthday || '2025-12-05'
    this.setData({
      babyName: app.globalData.babyName || '可颂',
      roleText: app.globalData.roleText || '父母',
      currentRelation: app.globalData.currentRelation || '',
      days: calcDays(birthday)
    })
  },

  loadCurrentSpace() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) return
    cloudApi.getCurrentSpace({ space_id: spaceId }).then(res => {
      if (!res.ok || !res.space) return
      const space = res.space
      const birthday = space.birthday || space.baby_birthday || ''
      app.globalData.babyName = space.baby_name || '可颂'
      app.globalData.babyBirthday = birthday
      app.globalData.currentSpace = space
      this.setData({ babyName: app.globalData.babyName, days: calcDays(birthday) })
    }).catch(err => console.warn('load space failed', err))
  },

  initRole() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    return cloudApi.getMyRole({ space_id: spaceId }).then(res => {
      if (!res || !res.ok) return
      if (res.need_join) {
        this.setData({ needJoin: true, currentRole: 'visitor', roleText: '访客' })
        return
      }
      const role = res.role || 'family'
      const roleText = roleUtil.getRoleText(role)
      const memberSpaceId = res.member && res.member.space_id
      if (!app.globalData.currentSpaceId && memberSpaceId) {
        app.globalData.currentSpaceId = memberSpaceId
        wx.setStorageSync('currentSpaceId', memberSpaceId)
      }
      app.globalData.currentRole = role
      app.globalData.currentSide = res.side || 'both'
      app.globalData.currentRelation = res.relation || (res.member && res.member.relation) || roleText
      app.globalData.roleText = roleText
      this.setData({ currentRole: role, roleText, currentRelation: app.globalData.currentRelation, needJoin: false })
    }).catch(err => {
      console.warn('load role failed', err)
      return null
    })
  },

  isToday(value) {
    if (!value) return false
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return false
    const now = new Date()
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
  },

  demoCareSummary() {
    return [
      { icon: '🍼', label: '喝奶', value: '2 次', isDemo: true },
      { icon: '😴', label: '睡眠', value: '3.5 小时', isDemo: true },
      { icon: '🧸', label: '出去玩', value: '1 次', isDemo: true },
      { icon: '🧷', label: '尿不湿', value: '剩 34 片', isDemo: true }
    ]
  },

  loadCareSummary() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId || (this.data.currentRole !== 'parent' && this.data.currentRole !== 'caregiver')) {
      this.setData({ careSummary: this.demoCareSummary(), summaryModeText: '示例数据' })
      return
    }
    Promise.all([
      cloudApi.listCareRecords({ space_id: spaceId }).catch(() => ({ ok: false, records: [] })),
      cloudApi.listSupplies({ space_id: spaceId }).catch(() => ({ ok: false, supplies: [] }))
    ]).then(([careRes, supplyRes]) => {
      const records = careRes.ok ? (careRes.records || []) : []
      const supplies = supplyRes.ok ? (supplyRes.supplies || []) : []
      const today = records.filter(item => this.isToday(item.recorded_at || item.created_at))
      if (!today.length && !supplies.length) {
        this.setData({ careSummary: this.demoCareSummary(), summaryModeText: '示例数据' })
        return
      }
      const count = keyword => today.filter(item => String(item.type || '').indexOf(keyword) >= 0).length
      const sleepMinutes = today.filter(item => String(item.type || '').indexOf('睡眠') >= 0).reduce((sum, item) => sum + Number(item.value || (item.extra_fields && item.extra_fields.duration) || 0), 0)
      const diaper = supplies.find(item => String(item.name || '').indexOf('尿不湿') >= 0)
      this.setData({
        summaryModeText: '今日数据',
        careSummary: [
          { icon: '🍼', label: '喝奶', value: `${count('喝奶')} 次`, isDemo: false },
          { icon: '😴', label: '睡眠', value: `${(sleepMinutes / 60).toFixed(1)} 小时`, isDemo: false },
          { icon: '🧸', label: '出去玩', value: `${count('出去玩') + count('晒太阳')} 次`, isDemo: false },
          { icon: '🧷', label: '尿不湿', value: diaper ? `${diaper.current_quantity || 0} ${diaper.unit || ''}` : `${count('换尿布')} 次`, isDemo: false }
        ]
      })
    })
  },

  normalizePost(item) {
    const media = item.media_files || []
    const firstMedia = media[0] || null
    const liked = !!item.liked
    return {
      id: item._id || item.id,
      title: item.title || '可颂的新动态',
      time: item.created_at_text || item.time || '刚刚',
      visibility: item.visibility_text || item.visibility || '双方家庭可见',
      text: item.content || item.text || '',
      likes: item.like_count || item.likes || 0,
      liked,
      likeText: liked ? '❤️ 已赞' : '🤍 点赞',
      comments: (item.comments || []).map(formatComment),
      commentCount: (item.comments || []).length,
      hasMedia: media.length > 0,
      firstMedia,
      isImage: firstMedia && firstMedia.type === 'image',
      isMilestone: item.type === 'milestone'
    }
  },

  loadPosts() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) { this.setData({ posts: [demoPost()] }); return }
    cloudApi.listPosts({ space_id: spaceId, onlyTimeline: true }).then(res => {
      if (!res.ok) return
      const posts = (res.posts || []).map(item => this.normalizePost(item))
      this.setData({ posts: posts.length ? posts : [demoPost()] })
    }).catch(err => console.warn('load posts failed', err))
  },

  onCommentInput(e) { this.setData({ [`commentInputs.${e.currentTarget.dataset.id}`]: e.detail.value }) },
  submitComment(e) {
    const postId = e.currentTarget.dataset.id
    const content = this.data.commentInputs[postId]
    if (!content) { wx.showToast({ title: '请输入评论', icon: 'none' }); return }
    const postIndex = this.data.posts.findIndex(item => item.id === postId)
    const nickname = this.data.currentRelation || app.globalData.currentRelation || this.data.roleText
    cloudApi.createComment({ post_id: postId, content, nickname }).then(res => {
      if (!res.ok) { wx.showToast({ title: res.message || '评论失败', icon: 'none' }); return }
      this.setData({ [`commentInputs.${postId}`]: '' })
      if (postIndex >= 0) {
        const currentComments = this.data.posts[postIndex].comments || []
        const nextComment = formatComment(res.comment || { content, nickname })
        this.setData({
          [`posts[${postIndex}].comments`]: [...currentComments, nextComment],
          [`posts[${postIndex}].commentCount`]: currentComments.length + 1
        })
      } else {
        this.loadPosts()
      }
    }).catch(() => wx.showToast({ title: '云函数失败', icon: 'none' }))
  },
  toggleLike(e) {
    const postId = e.currentTarget.dataset.id
    const index = this.data.posts.findIndex(item => item.id === postId)
    if (index < 0) return
    const current = this.data.posts[index]
    const nextLiked = !current.liked
    const nextLikes = nextLiked ? (current.likes || 0) + 1 : Math.max(0, (current.likes || 0) - 1)
    this.setData({
      [`posts[${index}].liked`]: nextLiked,
      [`posts[${index}].likes`]: nextLikes,
      [`posts[${index}].likeText`]: nextLiked ? '❤️ 已赞' : '🤍 点赞'
    })
    if (String(postId || '').indexOf('demo_') === 0) return
    cloudApi.toggleLike({ post_id: postId }).then(res => {
      if (!res.ok) throw new Error(res.message || '操作失败')
      if (typeof res.like_count === 'number') {
        this.setData({ [`posts[${index}].likes`]: res.like_count })
      }
    }).catch(() => {
      this.setData({
        [`posts[${index}].liked`]: current.liked,
        [`posts[${index}].likes`]: current.likes || 0,
        [`posts[${index}].likeText`]: current.likeText
      })
      wx.showToast({ title: '点赞失败', icon: 'none' })
    })
  },
  goPublish() { wx.navigateTo({ url: '/pages/publish/publish' }) },
  goCare() { wx.switchTab({ url: '/pages/care/care' }) },
  goFamily() { wx.switchTab({ url: '/pages/family/family' }) },
  goSetup() { wx.navigateTo({ url: '/pages/setup/setup' }) },
  goJoin() { wx.navigateTo({ url: '/pages/join/join' }) }
})
