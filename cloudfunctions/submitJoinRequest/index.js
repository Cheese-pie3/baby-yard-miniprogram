const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

function normalizeRole(relation, roleRequested) {
  if (roleRequested === 'parent') return 'parent'
  if (relation === '爸爸' || relation === '妈妈') return 'parent'
  if (roleRequested === 'caregiver' || relation === '育儿嫂') return 'caregiver'
  return 'family'
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const now = new Date()
  let spaceId = event.space_id || ''

  if (!spaceId && event.invite_code) {
    const code = String(event.invite_code || '').trim().toUpperCase()
    const spaceRes = await db.collection('baby_spaces').where({ invite_code: code }).limit(1).get()
    if (spaceRes.data.length) spaceId = spaceRes.data[0]._id
  }

  if (!spaceId) return { ok: false, message: '缺少小院邀请码，请输入父母提供的邀请码。' }

  const role = normalizeRole(event.relation, event.role_requested)
  const existed = await db.collection('join_requests').where({ space_id: spaceId, openid: wxContext.OPENID, status: 'pending' }).limit(1).get()
  if (existed.data.length) {
    return { ok: true, already_pending: true, request_id: existed.data[0]._id, message: '你已经提交过申请，等待父母确认。' }
  }

  const request = {
    space_id: spaceId,
    openid: wxContext.OPENID,
    nickname: event.nickname || '微信用户',
    relation: event.relation || '外婆',
    role_requested: role,
    suggested_side: role === 'parent' ? 'both' : (event.suggested_side || 'both'),
    suggested_side_text: role === 'parent' ? '父母管理员' : (event.suggested_side_text || '双方家庭'),
    status: 'pending',
    created_at: now
  }

  const res = await db.collection('join_requests').add({ data: request })
  return { ok: true, request_id: res._id, request }
}
