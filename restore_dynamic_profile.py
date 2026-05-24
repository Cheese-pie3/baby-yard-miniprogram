from pathlib import Path
base = Path('D:/baby-yard')

index_js = '''const cloudApi = require('../../utils/cloudApi')
const roleUtil = require('../../utils/role')
const app = getApp()

function calcDays(birthday) {
  if (!birthday) return 0
  const birth = new Date(String(birthday).replace(/\\./g, '-'))
  const now = new Date()
  if (Number.isNaN(birth.getTime())) return 0
  birth.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.max(0, Math.floor((now - birth) / (1000 * 60 * 60 * 24)) + 1)
}

function demoPost() {
  return {
    id: 'demo_home_1',
    title: '\u6b22\u8fce\u6765\u5230\u53ef\u9882\u7684\u5c0f\u9662',
    time: '\u521a\u521a',
    visibility: '\u53cc\u65b9\u5bb6\u5ead\u53ef\u89c1',
    text: '\u8fd9\u91cc\u4f1a\u5c55\u793a\u5b9d\u5b9d\u7684\u6210\u957f\u52a8\u6001\u3001\u7eaa\u5ff5\u4e8b\u4ef6\u3001\u7167\u7247\u548c\u5bb6\u4eba\u7684\u4e92\u52a8\u3002',
    likes: 1,
    liked: false,
    likeText: '\U0001f90d \u70b9\u8d5e',
    commentCount: 0,
    hasMedia: false,
    isMilestone: false
  }
}

Page({
  data: {
    babyName: '\u53ef\u9882',
    days: 0,
    currentRole: 'parent',
    roleText: '\u7236\u6bcd',
    needJoin: false,
    summaryModeText: '\u793a\u4f8b\u6570\u636e',
    careSummary: [
      { icon: '\U0001f37c', label: '\u559d\u5976', value: '2 \u6b21', isDemo: true },
      { icon: '\U0001f634', label: '\u7761\u7720', value: '3.5 \u5c0f\u65f6', isDemo: true },
      { icon: '\U0001f9f8', label: '\u51fa\u53bb\u73a9', value: '1 \u6b21', isDemo: true },
      { icon: '\U0001f9f7', label: '\u5c3f\u4e0d\u6e7f', value: '\u5269 34 \u7247', isDemo: true }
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
    this.initRole()
    this.loadCurrentSpace()
    this.loadPosts()
    this.loadCareSummary()
  },

  loadLocalBasics() {
    const birthday = app.globalData.babyBirthday || '2026-03-01'
    this.setData({
      babyName: app.globalData.babyName || '\u53ef\u9882',
      roleText: app.globalData.roleText || '\u7236\u6bcd',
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
      app.globalData.babyName = space.baby_name || '\u53ef\u9882'
      app.globalData.babyBirthday = birthday
      app.globalData.currentSpace = space
      this.setData({ babyName: app.globalData.babyName, days: calcDays(birthday) })
    }).catch(err => console.warn('load space failed', err))
  },

  initRole() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    cloudApi.getMyRole({ space_id: spaceId }).then(res => {
      if (!res || !res.ok) return
      if (res.need_join) {
        this.setData({ needJoin: true, currentRole: 'visitor', roleText: '\u8bbf\u5ba2' })
        return
      }
      const role = res.role || 'family'
      const roleText = roleUtil.getRoleText(role)
      app.globalData.currentRole = role
      app.globalData.currentSide = res.side || 'both'
      app.globalData.roleText = roleText
      this.setData({ currentRole: role, roleText, needJoin: false })
    }).catch(err => console.warn('load role failed', err))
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
      { icon: '\U0001f37c', label: '\u559d\u5976', value: '2 \u6b21', isDemo: true },
      { icon: '\U0001f634', label: '\u7761\u7720', value: '3.5 \u5c0f\u65f6', isDemo: true },
      { icon: '\U0001f9f8', label: '\u51fa\u53bb\u73a9', value: '1 \u6b21', isDemo: true },
      { icon: '\U0001f9f7', label: '\u5c3f\u4e0d\u6e7f', value: '\u5269 34 \u7247', isDemo: true }
    ]
  },

  loadCareSummary() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId || this.data.currentRole !== 'parent') {
      this.setData({ careSummary: this.demoCareSummary(), summaryModeText: '\u793a\u4f8b\u6570\u636e' })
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
        this.setData({ careSummary: this.demoCareSummary(), summaryModeText: '\u793a\u4f8b\u6570\u636e' })
        return
      }
      const count = keyword => today.filter(item => String(item.type || '').indexOf(keyword) >= 0).length
      const sleepMinutes = today.filter(item => String(item.type || '').indexOf('\u7761\u7720') >= 0).reduce((sum, item) => sum + Number(item.value || (item.extra_fields && item.extra_fields.duration) || 0), 0)
      const diaper = supplies.find(item => String(item.name || '').indexOf('\u5c3f\u4e0d\u6e7f') >= 0)
      this.setData({
        summaryModeText: '\u4eca\u65e5\u6570\u636e',
        careSummary: [
          { icon: '\U0001f37c', label: '\u559d\u5976', value: `${count('\u559d\u5976')} \u6b21`, isDemo: false },
          { icon: '\U0001f634', label: '\u7761\u7720', value: `${(sleepMinutes / 60).toFixed(1)} \u5c0f\u65f6`, isDemo: false },
          { icon: '\U0001f9f8', label: '\u51fa\u53bb\u73a9', value: `${count('\u51fa\u53bb\u73a9') + count('\u6652\u592a\u9633')} \u6b21`, isDemo: false },
          { icon: '\U0001f9f7', label: '\u5c3f\u4e0d\u6e7f', value: diaper ? `${diaper.current_quantity || 0} ${diaper.unit || ''}` : `${count('\u6362\u5c3f\u5e03')} \u6b21`, isDemo: false }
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
      title: item.title || '\u53ef\u9882\u7684\u65b0\u52a8\u6001',
      time: item.created_at_text || item.time || '\u521a\u521a',
      visibility: item.visibility_text || item.visibility || '\u53cc\u65b9\u5bb6\u5ead\u53ef\u89c1',
      text: item.content || item.text || '',
      likes: item.like_count || item.likes || 0,
      liked,
      likeText: liked ? '\u2764\ufe0f \u5df2\u8d5e' : '\U0001f90d \u70b9\u8d5e',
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
    if (!content) { wx.showToast({ title: '\u8bf7\u8f93\u5165\u8bc4\u8bba', icon: 'none' }); return }
    cloudApi.createComment({ post_id: postId, content, nickname: this.data.roleText }).then(res => {
      if (!res.ok) { wx.showToast({ title: res.message || '\u8bc4\u8bba\u5931\u8d25', icon: 'none' }); return }
      this.setData({ [`commentInputs.${postId}`]: '' })
      this.loadPosts()
    }).catch(() => wx.showToast({ title: '\u4e91\u51fd\u6570\u5931\u8d25', icon: 'none' }))
  },
  toggleLike(e) {
    const postId = e.currentTarget.dataset.id
    if (String(postId || '').indexOf('demo_') === 0) { wx.showToast({ title: '\u5df2\u70b9\u8d5e', icon: 'success' }); return }
    cloudApi.toggleLike({ post_id: postId }).then(res => {
      if (!res.ok) { wx.showToast({ title: '\u64cd\u4f5c\u5931\u8d25', icon: 'none' }); return }
      this.loadPosts()
    }).catch(() => wx.showToast({ title: '\u4e91\u51fd\u6570\u5931\u8d25', icon: 'none' }))
  },
  goPublish() { wx.navigateTo({ url: '/pages/publish/publish' }) },
  goCare() { wx.switchTab({ url: '/pages/care/care' }) },
  goJoin() { wx.switchTab({ url: '/pages/family/family' }) }
})
'''

index_wxml = '''<view class="container">
  <view class="home-hero">
    <view class="hero-top">
      <view class="hero-copy">
        <view class="baby-tag">\u5b9d\u5b9d\u5c0f\u9662 \u00b7 {{roleText}}\u7aef</view>
        <view class="hero-title">{{babyName}}\u4eca\u5929 {{days}} \u5929\u5566</view>
        <view class="hero-sub">\u8bb0\u5f55\u6210\u957f\u3001\u7167\u62a4\u548c\u5bb6\u4eba\u5171\u4eab\uff0c\u4e00\u8d77\u770b\u89c1\u5b9d\u5b9d\u6bcf\u5929\u7684\u5c0f\u53d8\u5316\u3002</view>
      </view>
      <view class="croissant-avatar">\U0001f476</view>
    </view>
  </view>

  <view wx:if="{{needJoin}}" class="elder-card">
    <view class="elder-title">\u8fd8\u6ca1\u6709\u52a0\u5165\u5c0f\u9662</view>
    <view class="elder-sub">\u8bf7\u8f93\u5165\u7236\u6bcd\u7ed9\u4f60\u7684\u9080\u8bf7\u7801\uff0c\u63d0\u4ea4\u540e\u7b49\u5f85\u7236\u6bcd\u786e\u8ba4\u3002</view>
    <view class="primary-btn" bindtap="goJoin">\u8f93\u5165\u9080\u8bf7\u7801\u52a0\u5165</view>
  </view>

  <view class="summary-card">
    <view class="summary-head"><view class="summary-title">\u4eca\u65e5\u603b\u89c8</view><view class="summary-note">{{summaryModeText}}</view></view>
    <view class="summary-grid">
      <block wx:for="{{careSummary}}" wx:key="label">
        <view class="summary-item"><view class="summary-icon">{{item.icon}}</view><view class="summary-value">{{item.value}}</view><view class="summary-label">{{item.label}}</view></view>
      </block>
    </view>
  </view>

  <view class="quick-grid">
    <view class="quick-card" bindtap="goPublish"><view class="quick-icon">\U0001f4dd</view><view><view class="quick-title">\u53d1\u5e03\u52a8\u6001/\u7eaa\u5ff5</view><view class="quick-desc">\u7236\u6bcd\u51b3\u5b9a\u8c01\u80fd\u770b</view></view></view>
    <view class="quick-card" bindtap="goCare"><view class="quick-icon">\U0001f37c</view><view><view class="quick-title">\u7167\u62a4\u4e0e\u5f00\u652f</view><view class="quick-desc">\u8bb0\u5f55\u7167\u62a4\u3001\u5e93\u5b58\u3001\u8d2d\u4e70</view></view></view>
    <view class="quick-card" bindtap="goJoin"><view class="quick-icon">\U0001f48c</view><view><view class="quick-title">\u9080\u8bf7\u5bb6\u4eba</view><view class="quick-desc">\u9080\u8bf7\u7801 + \u7236\u6bcd\u786e\u8ba4</view></view></view>
  </view>

  <view class="timeline-title"><view class="section-title">\u6210\u957f\u65f6\u95f4\u7ebf</view><view class="timeline-tip">\u8bc4\u8bba\u8ddf\u968f\u52a8\u6001\u53ef\u89c1\u8303\u56f4</view></view>

  <block wx:for="{{posts}}" wx:key="id">
    <view class="post-card">
      <view class="post-header"><view><view class="post-title"><text wx:if="{{item.isMilestone}}">\u91cd\u70b9\u7eaa\u5ff5 \u00b7 </text>{{item.title}}</view><view class="post-time">{{item.time}}</view></view><view class="visibility-tag">{{item.visibility}}</view></view>
      <view wx:if="{{item.hasMedia}}" class="media-display"><view class="media-display-item"><image wx:if="{{item.isImage}}" class="media-image" mode="aspectFill" src="{{item.firstMedia.file_id}}"></image><view wx:else class="video-placeholder">\u89c6\u9891\u5df2\u4e0a\u4f20</view></view></view>
      <view wx:else class="photo-placeholder"><view class="photo-circle">\U0001f4f7</view><view class="photo-title">{{babyName}}\u7167\u7247 / \u89c6\u9891</view><view class="photo-desc">\u6210\u957f\u52a8\u6001\u7167\u7247 / \u89c6\u9891</view></view>
      <view class="post-text">{{item.text}}</view>
      <view class="post-actions"><view class="action-pill" data-id="{{item.id}}" bindtap="toggleLike">{{item.likeText}} {{item.likes}}</view><view class="action-pill">\U0001f4ac \u8bc4\u8bba {{item.commentCount}}</view></view>
      <view class="comment-input-row"><input class="comment-input" placeholder="\u7ed9{{babyName}}\u7559\u4e00\u53e5\u8bdd" value="{{commentInputs[item.id]}}" data-id="{{item.id}}" bindinput="onCommentInput" /><view class="comment-send" data-id="{{item.id}}" bindtap="submitComment">\u53d1\u9001</view></view>
    </view>
  </block>
</view>
'''

index_wxss = '''.home-hero { background: linear-gradient(145deg, #FFF1DD 0%, #FFE4C6 62%, #FFF9F1 100%); border-radius: 42rpx; padding: 34rpx; margin-bottom: 24rpx; border: 2rpx solid #FFE5CA; box-shadow: 0 16rpx 34rpx rgba(185, 128, 82, 0.12); }
.hero-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 20rpx; }
.hero-copy { flex: 1; min-width: 0; }
.baby-tag { display: inline-flex; padding: 8rpx 18rpx; border-radius: 999rpx; background: #FFFFFF; color: #D9855B; font-size: 23rpx; font-weight: 900; margin-bottom: 14rpx; }
.hero-title { font-size: 44rpx; font-weight: 950; color: #4A3A32; line-height: 1.2; }
.hero-sub { margin-top: 12rpx; font-size: 26rpx; color: #8D6F5A; line-height: 1.55; }
.croissant-avatar { width: 112rpx; height: 112rpx; border-radius: 50%; background: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 56rpx; box-shadow: 0 10rpx 24rpx rgba(185, 128, 82, 0.14); flex-shrink: 0; }
.summary-card, .elder-card { background: #FFFFFF; border-radius: 36rpx; padding: 26rpx; margin-bottom: 24rpx; box-shadow: 0 12rpx 30rpx rgba(139, 92, 55, 0.08); }
.summary-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18rpx; }
.summary-title, .elder-title { font-size: 30rpx; font-weight: 950; color: #4A3A32; }
.summary-note { font-size: 22rpx; color: #D9855B; background: #FFF0E2; border-radius: 999rpx; padding: 8rpx 14rpx; font-weight: 850; }
.summary-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14rpx; }
.summary-item { background: #FFF9F1; border-radius: 26rpx; padding: 18rpx 8rpx; text-align: center; }
.summary-icon { font-size: 36rpx; }
.summary-value { margin-top: 8rpx; font-size: 24rpx; font-weight: 950; color: #4A3A32; }
.summary-label { margin-top: 4rpx; font-size: 22rpx; color: #9A8B7F; }
.elder-sub { margin-top: 8rpx; font-size: 26rpx; color: #8D7B6E; line-height: 1.6; }
.quick-grid { display: grid; grid-template-columns: 1fr; gap: 18rpx; margin-bottom: 24rpx; }
.quick-card { background: #FFFFFF; border-radius: 32rpx; padding: 24rpx; min-height: 106rpx; box-shadow: 0 8rpx 24rpx rgba(139, 92, 55, 0.08); display: flex; align-items: center; gap: 18rpx; }
.quick-icon { width: 68rpx; height: 68rpx; border-radius: 50%; background: #FFF0E2; display: flex; align-items: center; justify-content: center; font-size: 34rpx; flex-shrink: 0; }
.quick-title { font-size: 30rpx; font-weight: 950; color: #4A3A32; }
.quick-desc { margin-top: 6rpx; font-size: 24rpx; color: #8D7B6E; }
.timeline-title { display: flex; justify-content: space-between; align-items: center; }
.timeline-tip { font-size: 22rpx; color: #9A8B7F; }
.post-card { background: #FFFFFF; border-radius: 38rpx; padding: 28rpx; margin-bottom: 24rpx; box-shadow: 0 12rpx 30rpx rgba(139, 92, 55, 0.08); }
.post-header { display: flex; justify-content: space-between; gap: 18rpx; margin-bottom: 18rpx; }
.post-title { font-size: 32rpx; font-weight: 950; color: #4A3A32; }
.post-time { margin-top: 8rpx; font-size: 24rpx; color: #A69282; }
.visibility-tag { flex-shrink: 0; height: 46rpx; line-height: 46rpx; padding: 0 16rpx; border-radius: 999rpx; background: #FFF0E2; color: #D9855B; font-size: 22rpx; font-weight: 850; }
.photo-placeholder { height: 360rpx; background: linear-gradient(135deg, #FFF0E2, #FFF9F1); border-radius: 30rpx; color: #D9855B; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.photo-circle { width: 94rpx; height: 94rpx; border-radius: 50%; background: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 44rpx; margin-bottom: 16rpx; }
.photo-title { font-size: 30rpx; font-weight: 950; }
.photo-desc { margin-top: 8rpx; color: #9E735C; font-size: 23rpx; }
.post-text { margin-top: 20rpx; font-size: 28rpx; color: #5F4B3F; line-height: 1.68; }
.post-actions { margin-top: 18rpx; display: flex; gap: 18rpx; }
.action-pill { background: #FFF0E2; color: #D9855B; border-radius: 999rpx; padding: 10rpx 18rpx; font-size: 24rpx; font-weight: 850; }
.media-display { display: grid; grid-template-columns: 1fr; gap: 14rpx; margin-top: 12rpx; }
.media-display-item { min-height: 320rpx; border-radius: 30rpx; overflow: hidden; background: #FFF0E2; }
.media-image { width: 100%; height: 360rpx; display: block; }
.video-placeholder { height: 320rpx; display: flex; align-items: center; justify-content: center; color: #D9855B; font-size: 32rpx; font-weight: 950; }
.comment-input-row { margin-top: 18rpx; display: flex; gap: 12rpx; align-items: center; }
.comment-input { flex: 1; background: #FFF9F1; border-radius: 999rpx; padding: 18rpx 22rpx; font-size: 25rpx; color: #4A3A32; }
.comment-send { background: #F2A66F; color: #FFFFFF; border-radius: 999rpx; padding: 18rpx 24rpx; font-size: 24rpx; font-weight: 950; }
'''

profile_js = '''const cloudApi = require('../../utils/cloudApi')
const app = getApp()

function calcDays(birthday) {
  if (!birthday) return 0
  const birth = new Date(String(birthday).replace(/\\./g, '-'))
  const now = new Date()
  if (Number.isNaN(birth.getTime())) return 0
  birth.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.max(0, Math.floor((now - birth) / (1000 * 60 * 60 * 24)) + 1)
}

Page({
  data: {
    babyName: '\u53ef\u9882',
    birthday: '',
    days: 0,
    inviteCode: '',
    role: '\u7236\u6bcd',
    avatarUrl: ''
  },

  onShow() {
    this.setData({ role: app.globalData.roleText || '\u7236\u6bcd', avatarUrl: wx.getStorageSync('babyAvatarUrl') || app.globalData.babyAvatarUrl || '' })
    this.loadCurrentSpace()
  },

  loadCurrentSpace() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) {
      const birthday = app.globalData.babyBirthday || ''
      this.setData({ babyName: app.globalData.babyName || '\u53ef\u9882', birthday, days: calcDays(birthday) })
      return
    }
    cloudApi.getCurrentSpace({ space_id: spaceId }).then(res => {
      if (!res.ok || !res.space) return
      const space = res.space
      const birthday = space.birthday || ''
      const avatarUrl = wx.getStorageSync('babyAvatarUrl') || space.avatar_url || ''
      app.globalData.babyName = space.baby_name || '\u53ef\u9882'
      app.globalData.babyBirthday = birthday
      app.globalData.babyAvatarUrl = avatarUrl
      app.globalData.currentSpace = space
      this.setData({ babyName: app.globalData.babyName, birthday, days: calcDays(birthday), inviteCode: space.invite_code || '', avatarUrl })
    }).catch(err => console.warn('load baby profile failed', err))
  },

  chooseAvatar() {
    wx.chooseMedia({ count: 1, mediaType: ['image'], sourceType: ['album', 'camera'] }).then(res => {
      const file = res.tempFiles && res.tempFiles[0]
      if (!file) return
      const localPath = file.tempFilePath
      this.setData({ avatarUrl: localPath })
      wx.setStorageSync('babyAvatarUrl', localPath)
      app.globalData.babyAvatarUrl = localPath
      this.uploadAvatar(localPath)
    }).catch(() => {})
  },

  uploadAvatar(filePath) {
    if (!wx.cloud || !filePath) return
    const ext = filePath.split('.').pop() || 'jpg'
    wx.cloud.uploadFile({ cloudPath: `baby-yard/avatar-${Date.now()}.${ext}`, filePath }).then(res => {
      if (!res.fileID) return
      this.setData({ avatarUrl: res.fileID })
      wx.setStorageSync('babyAvatarUrl', res.fileID)
      app.globalData.babyAvatarUrl = res.fileID
      wx.showToast({ title: '\u5934\u50cf\u5df2\u66f4\u65b0', icon: 'success' })
    }).catch(() => {
      wx.showToast({ title: '\u5df2\u66f4\u6362\u672c\u5730\u9884\u89c8', icon: 'none' })
    })
  },

  copyInviteCode() {
    if (!this.data.inviteCode) { wx.showToast({ title: '\u6682\u65e0\u9080\u8bf7\u7801', icon: 'none' }); return }
    wx.setClipboardData({ data: this.data.inviteCode, success: () => wx.showToast({ title: '\u9080\u8bf7\u7801\u5df2\u590d\u5236', icon: 'success' }) })
  }
})
'''

profile_wxml = '''<view class="container">
  <view class="profile-hero">
    <view class="profile-avatar-wrap" bindtap="chooseAvatar">
      <image wx:if="{{avatarUrl}}" class="avatar-image" mode="aspectFill" src="{{avatarUrl}}"></image>
      <view wx:else class="avatar-large">\U0001f476</view>
      <view class="avatar-edit">\u66f4\u6362</view>
    </view>
    <view class="profile-main">
      <view class="profile-kicker">\u5b9d\u5b9d\u5c0f\u9662</view>
      <view class="profile-title">{{babyName}}</view>
      <view class="profile-sub">\u51fa\u751f\u65e5\u671f\uff1a{{birthday}}</view>
      <view class="profile-days">\u4eca\u5929\u7b2c {{days}} \u5929 \u00b7 {{role}}</view>
    </view>
  </view>

  <view class="invite-card">
    <view class="invite-title">\u5c0f\u9662\u9080\u8bf7\u7801</view>
    <view class="invite-code">{{inviteCode}}</view>
    <view class="primary-btn" bindtap="copyInviteCode">\u590d\u5236\u9080\u8bf7\u7801</view>
  </view>
</view>
'''

profile_wxss = '''.profile-hero { background: linear-gradient(145deg, #FFF1DD 0%, #FFE4C6 72%, #FFF8ED 100%); color: #4A3A32; border-radius: 42rpx; padding: 34rpx; display: flex; align-items: center; gap: 24rpx; margin-bottom: 24rpx; border: 2rpx solid #FFE5CA; box-shadow: 0 16rpx 36rpx rgba(185,128,82,.12); }
.profile-avatar-wrap { width: 142rpx; height: 142rpx; border-radius: 50%; background: rgba(255,255,255,.72); display: flex; align-items: center; justify-content: center; flex-shrink: 0; position: relative; }
.avatar-large, .avatar-image { width: 112rpx; height: 112rpx; border-radius: 50%; background: #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 54rpx; box-shadow: 0 10rpx 24rpx rgba(139,92,55,.08); overflow: hidden; }
.avatar-edit { position: absolute; right: -8rpx; bottom: 4rpx; background: #D9855B; color: #FFFFFF; border-radius: 999rpx; padding: 6rpx 12rpx; font-size: 20rpx; font-weight: 900; box-shadow: 0 6rpx 14rpx rgba(217,133,91,.24); }
.profile-main { flex: 1; min-width: 0; }
.profile-kicker { display: inline-flex; background: #FFFFFF; color: #D9855B; border-radius: 999rpx; padding: 7rpx 16rpx; font-size: 22rpx; font-weight: 900; margin-bottom: 12rpx; }
.profile-title { font-size: 46rpx; font-weight: 950; color: #4A3A32; line-height: 1.15; }
.profile-sub { margin-top: 10rpx; font-size: 25rpx; color: #8D6F5A; }
.profile-days { margin-top: 12rpx; display: inline-flex; background: rgba(255,255,255,.72); color: #D9855B; border-radius: 999rpx; padding: 8rpx 16rpx; font-size: 24rpx; font-weight: 900; }
.invite-card { background: #FFFFFF; border-radius: 34rpx; padding: 28rpx; margin-bottom: 24rpx; box-shadow: 0 8rpx 24rpx rgba(139,92,55,.08); }
.invite-title { font-size: 30rpx; font-weight: 950; color: #4A3A32; }
.invite-code { margin: 20rpx 0; padding: 22rpx; border-radius: 24rpx; background: #FFF0E2; color: #D9855B; font-size: 34rpx; font-weight: 950; text-align: center; letter-spacing: 2rpx; word-break: break-all; overflow-wrap: anywhere; line-height: 1.35; }
'''

files = {
  'miniprogram/pages/index/index.js': index_js,
  'miniprogram/pages/index/index.wxml': index_wxml,
  'miniprogram/pages/index/index.wxss': index_wxss,
  'miniprogram/pages/profile/profile.js': profile_js,
  'miniprogram/pages/profile/profile.wxml': profile_wxml,
  'miniprogram/pages/profile/profile.wxss': profile_wxss,
}
for rel, content in files.items():
  (base / rel).write_text(content, encoding='utf-8')
