from pathlib import Path
base = Path('D:/baby-yard')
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

  <view class="summary-card">
    <view class="summary-head">
      <view class="summary-title">\u4eca\u65e5\u603b\u89c8</view>
      <view class="summary-note">{{summaryModeText}}</view>
    </view>
    <view class="summary-grid">
      <block wx:for="{{careSummary}}" wx:key="label">
        <view class="summary-item">
          <view class="summary-icon">{{item.icon}}</view>
          <view class="summary-value">{{item.value}}</view>
          <view class="summary-label">{{item.label}}</view>
        </view>
      </block>
    </view>
  </view>

  <view class="quick-grid">
    <view class="quick-card" bindtap="goPublish">
      <view class="quick-icon">\U0001f4dd</view>
      <view><view class="quick-title">\u53d1\u5e03\u52a8\u6001/\u7eaa\u5ff5</view><view class="quick-desc">\u7236\u6bcd\u51b3\u5b9a\u8c01\u80fd\u770b</view></view>
    </view>
    <view class="quick-card" bindtap="goCare">
      <view class="quick-icon">\U0001f37c</view>
      <view><view class="quick-title">\u7167\u62a4\u4e0e\u5f00\u652f</view><view class="quick-desc">\u8bb0\u5f55\u7167\u62a4\u3001\u5e93\u5b58\u3001\u8d2d\u4e70</view></view>
    </view>
    <view class="quick-card" bindtap="goJoin">
      <view class="quick-icon">\U0001f48c</view>
      <view><view class="quick-title">\u9080\u8bf7\u5bb6\u4eba</view><view class="quick-desc">\u9080\u8bf7\u7801 + \u7236\u6bcd\u786e\u8ba4</view></view>
    </view>
  </view>

  <view class="timeline-title"><view class="section-title">\u6210\u957f\u65f6\u95f4\u7ebf</view></view>

  <block wx:for="{{posts}}" wx:key="id">
    <view class="post-card">
      <view class="post-header"><view><view class="post-title">{{item.title}}</view><view class="post-time">{{item.time}}</view></view><view class="visibility-tag">{{item.visibility}}</view></view>
      <view class="photo-placeholder"><view class="photo-circle">\U0001f4f7</view><view class="photo-title">{{babyName}}\u7167\u7247 / \u89c6\u9891</view><view class="photo-desc">\u6210\u957f\u52a8\u6001\u7167\u7247 / \u89c6\u9891</view></view>
      <view class="post-text">{{item.text}}</view>
      <view class="post-actions"><view class="action-pill" data-id="{{item.id}}" bindtap="toggleLike">\U0001f90d \u70b9\u8d5e {{item.likes}}</view><view class="action-pill">\U0001f4ac \u8bc4\u8bba {{item.commentCount}}</view></view>
    </view>
  </block>
</view>
'''
index_js = '''const app = getApp()\n\nfunction calcDays(birthday) {\n  if (!birthday) return 0\n  const birth = new Date(String(birthday).replace(/\\./g, '-'))\n  const now = new Date()\n  if (Number.isNaN(birth.getTime())) return 0\n  birth.setHours(0, 0, 0, 0)\n  now.setHours(0, 0, 0, 0)\n  return Math.max(0, Math.floor((now - birth) / (1000 * 60 * 60 * 24)) + 1)\n}\n\nPage({\n  data: {\n    babyName: '\u53ef\u9882',\n    days: 0,\n    roleText: '\u7236\u6bcd',\n    summaryModeText: '\u793a\u4f8b\u6570\u636e',\n    careSummary: [\n      { icon: '\U0001f37c', label: '\u559d\u5976', value: '2 \u6b21' },\n      { icon: '\U0001f634', label: '\u7761\u7720', value: '3.5 \u5c0f\u65f6' },\n      { icon: '\U0001f9f8', label: '\u51fa\u53bb\u73a9', value: '1 \u6b21' },\n      { icon: '\U0001f9f7', label: '\u5c3f\u4e0d\u6e7f', value: '\u5269 34 \u7247' }\n    ],\n    posts: [\n      { id: 'demo_home_1', title: '\u6b22\u8fce\u6765\u5230\u53ef\u9882\u7684\u5c0f\u9662', time: '\u521a\u521a', visibility: '\u53cc\u65b9\u5bb6\u5ead\u53ef\u89c1', text: '\u8fd9\u91cc\u4f1a\u5c55\u793a\u5b9d\u5b9d\u7684\u6210\u957f\u52a8\u6001\u3001\u7eaa\u5ff5\u4e8b\u4ef6\u3001\u7167\u7247\u548c\u5bb6\u4eba\u7684\u4e92\u52a8\u3002', likes: 1, commentCount: 0 }\n    ]\n  },\n\n  onLoad() {\n    const birthday = app.globalData.babyBirthday || '2026-03-01'\n    this.setData({\n      babyName: app.globalData.babyName || '\u53ef\u9882',\n      roleText: app.globalData.roleText || '\u7236\u6bcd',\n      days: calcDays(birthday)\n    })\n  },\n\n  goPublish() { wx.navigateTo({ url: '/pages/publish/publish' }) },\n  goCare() { wx.switchTab({ url: '/pages/care/care' }) },\n  goJoin() { wx.switchTab({ url: '/pages/family/family' }) },\n  toggleLike() { wx.showToast({ title: '\u5df2\u70b9\u8d5e', icon: 'success' }) }\n})\n'''
(base / 'miniprogram/pages/index/index.wxml').write_text(index_wxml, encoding='utf-8')
(base / 'miniprogram/pages/index/index.js').write_text(index_js, encoding='utf-8')
(base / 'miniprogram/pages/index/index.json').write_text('{\n  "navigationBarTitleText": "\\u53ef\\u9882\\u52a8\\u6001"\n}\n', encoding='ascii')
