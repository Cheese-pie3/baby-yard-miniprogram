const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

async function getMember(openid, spaceId) {
  if (!spaceId) return null
  const res = await db.collection('space_members').where({ openid, space_id: spaceId, status: 'active' }).limit(1).get()
  return res.data[0] || null
}

function permissionError(message = '没有权限') {
  return { ok: false, code: 'NO_PERMISSION', message }
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const spaceId = event.space_id || ''
  if (!spaceId) return { ok: false, message: '缺少小院 ID' }
  const member = await getMember(wxContext.OPENID, spaceId)
  if (!member || member.role !== 'parent') return permissionError('只有父母管理员可以查看加入申请。')

  const res = await db.collection('join_requests').where({ space_id: spaceId, status: 'pending' }).orderBy('created_at', 'desc').limit(50).get()
  return { ok: true, requests: res.data }
}
