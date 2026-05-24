from pathlib import Path
p = Path('D:/baby-yard/miniprogram/pages/index/index.wxml')
w = '''<view class="container">
  <view class="home-hero">
    <view class="hero-top">
      <view class="hero-copy">
        <view class="baby-tag">\u5b9d\u5b9d\u5c0f\u9662 \u00b7 \u7236\u6bcd\u7aef</view>
        <view class="hero-title">\u53ef\u9882\u4eca\u5929\u957f\u5927\u4e00\u70b9\u5566</view>
        <view class="hero-sub">\u8bb0\u5f55\u6210\u957f\u3001\u7167\u62a4\u548c\u5bb6\u4eba\u5171\u4eab\u3002</view>
      </view>
      <view class="croissant-avatar">\U0001f476</view>
    </view>
  </view>

  <view class="summary-card">
    <view class="summary-head">
      <view class="summary-title">\u4eca\u65e5\u603b\u89c8</view>
      <view class="summary-note">\u793a\u4f8b\u6570\u636e</view>
    </view>
    <view class="summary-grid">
      <view class="summary-item"><view class="summary-icon">\U0001f37c</view><view class="summary-value">2 \u6b21</view><view class="summary-label">\u559d\u5976</view></view>
      <view class="summary-item"><view class="summary-icon">\U0001f634</view><view class="summary-value">3.5 \u5c0f\u65f6</view><view class="summary-label">\u7761\u7720</view></view>
      <view class="summary-item"><view class="summary-icon">\U0001f9f8</view><view class="summary-value">1 \u6b21</view><view class="summary-label">\u51fa\u53bb\u73a9</view></view>
      <view class="summary-item"><view class="summary-icon">\U0001f9f7</view><view class="summary-value">34 \u7247</view><view class="summary-label">\u5c3f\u4e0d\u6e7f</view></view>
    </view>
  </view>

  <view class="quick-grid">
    <view class="quick-card" bindtap="goPublish"><view class="quick-icon">\U0001f4dd</view><view><view class="quick-title">\u53d1\u5e03\u52a8\u6001/\u7eaa\u5ff5</view><view class="quick-desc">\u7236\u6bcd\u51b3\u5b9a\u8c01\u80fd\u770b</view></view></view>
    <view class="quick-card" bindtap="goCare"><view class="quick-icon">\U0001f37c</view><view><view class="quick-title">\u7167\u62a4\u4e0e\u5f00\u652f</view><view class="quick-desc">\u8bb0\u5f55\u7167\u62a4\u3001\u5e93\u5b58\u3001\u8d2d\u4e70</view></view></view>
    <view class="quick-card" bindtap="goJoin"><view class="quick-icon">\U0001f48c</view><view><view class="quick-title">\u9080\u8bf7\u5bb6\u4eba</view><view class="quick-desc">\u9080\u8bf7\u7801 + \u7236\u6bcd\u786e\u8ba4</view></view></view>
  </view>

  <view class="post-card">
    <view class="post-header"><view><view class="post-title">\u6b22\u8fce\u6765\u5230\u53ef\u9882\u7684\u5c0f\u9662</view><view class="post-time">\u521a\u521a</view></view><view class="visibility-tag">\u53cc\u65b9\u5bb6\u5ead\u53ef\u89c1</view></view>
    <view class="photo-placeholder"><view class="photo-circle">\U0001f4f7</view><view class="photo-title">\u53ef\u9882\u7167\u7247 / \u89c6\u9891</view><view class="photo-desc">\u6210\u957f\u52a8\u6001\u7167\u7247 / \u89c6\u9891</view></view>
    <view class="post-text">\u8fd9\u91cc\u4f1a\u5c55\u793a\u5b9d\u5b9d\u7684\u6210\u957f\u52a8\u6001\u3001\u7eaa\u5ff5\u4e8b\u4ef6\u3001\u7167\u7247\u548c\u5bb6\u4eba\u7684\u4e92\u52a8\u3002</view>
    <view class="post-actions"><view class="action-pill">\U0001f90d \u70b9\u8d5e 1</view><view class="action-pill">\U0001f4ac \u8bc4\u8bba 0</view></view>
  </view>
</view>
'''
p.write_text(w, encoding='utf-8')
