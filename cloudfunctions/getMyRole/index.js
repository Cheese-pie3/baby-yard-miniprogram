const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const spaceId = event.space_id || ''

  const query = { openid, status: 'active' }
  if (spaceId) query.space_id = spaceId

  const res = await db.collection('space_members').where(query).limit(1).get()
  if (res.data.length) {
    const member = res.data[0]
    return { ok: true, role: member.role || 'family', side: member.side || 'both', relation: member.relation || '', need_join: false, member }
  }

  if (spaceId) {
    const pendingRes = await db.collection('join_requests').where({ space_id: spaceId, openid, status: 'pending' }).limit(1).get()
    if (pendingRes.data.length) {
      return {
        ok: true,
        role: 'visitor',
        side: 'none',
        relation: pendingRes.data[0].relation || '',
        need_join: true,
        pending: true,
        request: pendingRes.data[0],
        member: null,
        message: '加入申请已提交，等待父母确认。'
      }
    }
  }

  return {
    ok: true,
    role: 'visitor',
    side: 'none',
    relation: '',
    need_join: true,
    member: null,
    message: spaceId ? '当前用户还不是这个宝宝小院的成员，需要先提交加入申请。' : '当前用户还没有绑定宝宝小院，需要通过父母的邀请码加入。'
  }
}
