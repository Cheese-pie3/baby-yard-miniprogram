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
  const member = await getMember(wxContext.OPENID, spaceId)

  if (!member || !(member.role === 'parent' || member.role === 'caregiver') || member.can_view_care === false) {
    return permissionError('当前身份不能查看库存。')
  }

  const res = await db.collection('supplies').where({ space_id: spaceId }).orderBy('created_at', 'desc').limit(100).get()
  return { ok: true, supplies: res.data }
}
