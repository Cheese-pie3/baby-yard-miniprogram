App({
  globalData: {
    babyName: '宝宝',
    babyBirthday: '2025-12-05',
    avatarText: '👶',
    currentRole: 'visitor',
    currentSide: 'none',
    currentRelation: '',
    memberAvatarUrl: '',
    roleText: '访客',
    envId: 'cloud1-d7gq72rjv1d435283',
    user: null,
    currentSpaceId: '',
    currentSpace: null
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上基础库以使用云能力')
      return
    }

    wx.cloud.init({
      env: 'cloud1-d7gq72rjv1d435283',
      traceUser: true
    })

    this.globalData.currentSpaceId = wx.getStorageSync('currentSpaceId') || ''
    console.log('宝宝小院启动，云环境：cloud1-d7gq72rjv1d435283')

    wx.cloud.callFunction({ name: 'login', data: {} }).then(res => {
      this.globalData.user = res.result.user || null
    }).catch(err => {
      console.error('登录失败', err)
    })
  }
})
