const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

function normalizeInviteCode(code) {
  return String(code || '').trim().toUpperCase()
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const now = new Date()
  const inviteCode = normalizeInviteCode(event.invite_code || '1205')

  if (!inviteCode) return { ok: false, message: '请填写邀请码' }

  const userRes = await db.collection('users').where({ openid }).get()
  let userId = userRes.data[0] && userRes.data[0]._id
  if (!userId) {
    const newUser = await db.collection('users').add({ data: { openid, created_at: now, last_login_at: now } })
    userId = newUser._id
  }

  const existedCode = await db.collection('baby_spaces').where({ invite_code: inviteCode }).limit(1).get()
  if (existedCode.data.length) {
    const existedSpace = existedCode.data[0]
    const memberRes = await db.collection('space_members').where({ space_id: existedSpace._id, openid, status: 'active' }).limit(1).get()
    if (memberRes.data.length && memberRes.data[0].role === 'parent') {
      return { ok: true, existed: true, space_id: existedSpace._id, space: existedSpace, member: memberRes.data[0] }
    }
    return { ok: false, message: '这个邀请码已经被使用，请换一个，例如 KS1205' }
  }

  const space = {
    baby_name: event.baby_name || '宝宝',
    birthday: event.birthday || '2025-12-05',
    invite_code: inviteCode,
    avatar_text: event.avatar_text || '🥐',
    created_by: userId,
    created_by_openid: openid,
    created_at: now
  }

  const spaceRes = await db.collection('baby_spaces').add({ data: space })
  const member = {
    space_id: spaceRes._id,
    user_id: userId,
    openid,
    relation: event.relation || '妈妈',
    role: 'parent',
    side: 'both',
    can_view_care: true,
    can_edit_care: true,
    can_view_expense: true,
    can_post: true,
    can_comment: true,
    status: 'active',
    created_at: now
  }

  await db.collection('space_members').add({ data: member })
  return { ok: true, space_id: spaceRes._id, space, member }
}
