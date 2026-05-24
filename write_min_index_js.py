from pathlib import Path
p = Path('D:/baby-yard/miniprogram/pages/index/index.js')
js = '''Page({
  data: {},
  onLoad() {
    console.log('index page loaded')
  },
  goPublish() {
    wx.navigateTo({ url: '/pages/publish/publish' })
  },
  goCare() {
    wx.switchTab({ url: '/pages/care/care' })
  },
  goJoin() {
    wx.switchTab({ url: '/pages/family/family' })
  }
})
'''
p.write_text(js, encoding='utf-8')
