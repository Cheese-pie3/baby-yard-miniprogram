const cloudApi = require('../../utils/cloudApi')
const app = getApp()

Page({
  data: {
    mode: 'cover',
    statusTitle: '',
    statusDesc: '',
    canEnterYard: false,
    enterRoleText: '',

    babyName: '宝宝',
    birthday: '2025-12-05',
    inviteCode: '1205',
    relation: '妈妈',

    joinCode: '',
    foundBabyName: '',

    loading: false
  },

  onShow() {
    this.checkEntryStatus()
  },

  checkEntryStatus() {
    const spaceId = app.globalData.currentSpaceId || wx.getStorageSync('currentSpaceId') || ''
    if (!spaceId) return
    cloudApi.getMyRole({ space_id: spaceId }).then(res => {
      if (!res || !res.ok) return
      if (res.pending) {
        app.globalData.currentRole = 'visitor'
        app.globalData.roleText = '访客'
        this.setData({
          mode: 'pending',
          statusTitle: '申请已提交',
          statusDesc: '父母还没有确认你的身份。确认前请停留在这里，确认后重新打开小程序即可进入对应端口。'
        })
        return
      }
      if (res.need_join) {
        app.globalData.currentRole = 'visitor'
        app.globalData.roleText = '访客'
        this.setData({ mode: 'cover' })
        return
      }
      const role = res.role || 'family'
      app.globalData.currentRole = role
      app.globalData.currentSide = res.side || 'both'
      app.globalData.currentRelation = res.relation || (res.member && res.member.relation) || ''
      app.globalData.roleText = role === 'parent' ? '父母' : (role === 'caregiver' ? '育儿嫂' : '家人')
      this.setData({
        mode: 'cover',
        canEnterYard: true,
        enterRoleText: `${app.globalData.currentRelation || app.globalData.roleText}端`
      })
    }).catch(err => console.warn('入口身份检查失败', err))
  },

  enterYard() {
    wx.reLaunch({ url: '/pages/index/index' })
  },

  showCreate() {
    this.setData({
      mode: 'create'
    })
  },

  showJoin() {
    this.setData({
      mode: 'join'
    })
  },

  backToCover() {
    this.setData({
      mode: 'cover'
    })
  },

  onBabyNameInput(e) {
    this.setData({
      babyName: e.detail.value
    })
  },

  onBirthdayChange(e) {
    this.setData({
      birthday: e.detail.value
    })
  },

  onInviteCodeInput(e) {
    this.setData({
      inviteCode: e.detail.value
    })
  },

  onJoinCodeInput(e) {
    this.setData({
      joinCode: e.detail.value
    })
  },

  chooseRelation(e) {
    this.setData({
      relation: e.currentTarget.dataset.relation
    })
  },

  createSpace() {
    if (!this.data.babyName) {
      wx.showToast({
        title: '请填写宝宝昵称',
        icon: 'none'
      })
      return
    }

    if (!this.data.inviteCode) {
      wx.showToast({
        title: '请设置邀请码',
        icon: 'none'
      })
      return
    }

    this.setData({
      loading: true
    })

    cloudApi.createSpace({
      baby_name: this.data.babyName,
      birthday: this.data.birthday,
      invite_code: this.data.inviteCode,
      relation: this.data.relation,
      avatar_text: '🥐'
    }).then(res => {
      this.setData({
        loading: false
      })

      if (!res.ok) {
        wx.showToast({
          title: res.message || '创建失败',
          icon: 'none'
        })
        return
      }

      app.globalData.currentSpaceId = res.space_id
      app.globalData.babyName = res.space.baby_name
      app.globalData.babyBirthday = res.space.birthday
      app.globalData.currentSpace = res.space
      app.globalData.currentRole = 'parent'
      app.globalData.currentRelation = this.data.relation
      app.globalData.roleText = '父母'

      wx.setStorageSync('currentSpaceId', res.space_id)
      wx.setStorageSync('currentRole', 'parent')

      wx.showModal({
        title: '创建成功',
        content: `已经创建宝宝小院。邀请码：${res.space.invite_code}，可发给家人输入加入。`,
        showCancel: false,
        success: () => {
          wx.reLaunch({
            url: '/pages/index/index'
          })
        }
      })
    }).catch(err => {
      this.setData({
        loading: false
      })

      console.error(err)

      wx.showToast({
        title: '云函数调用失败',
        icon: 'none'
      })
    })
  },

  findSpaceByCode() {
    if (!this.data.joinCode) {
      wx.showToast({
        title: '请输入邀请码',
        icon: 'none'
      })
      return
    }

    this.setData({
      loading: true
    })

    cloudApi.findSpaceByInviteCode({
      invite_code: this.data.joinCode
    }).then(res => {
      this.setData({
        loading: false
      })

      if (!res.ok) {
        wx.showToast({
          title: res.message || '邀请码错误',
          icon: 'none'
        })
        return
      }

      app.globalData.currentSpaceId = res.space_id
      app.globalData.babyName = res.baby_name
      app.globalData.babyBirthday = res.birthday

      wx.setStorageSync('currentSpaceId', res.space_id)

      this.setData({
        foundBabyName: res.baby_name || '宝宝'
      })

      wx.navigateTo({
        url: `/pages/join/join?space_id=${res.space_id}&invite_code=${this.data.joinCode}`
      })
    }).catch(err => {
      this.setData({
        loading: false
      })

      console.error(err)

      wx.showToast({
        title: '查询失败',
        icon: 'none'
      })
    })
  }
})
