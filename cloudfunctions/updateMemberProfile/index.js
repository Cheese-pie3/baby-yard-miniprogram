const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const spaceId = event.space_id || ''
  const avatarUrl = String(event.avatar_url || '').trim()

  if (!spaceId) return { ok: false, message: '缺少小院 ID' }
  if (!avatarUrl) return { ok: false, message: '请先选择头像' }

  const memberRes = await db.collection('space_members').where({ openid, space_id: spaceId, status: 'active' }).limit(1).get()
  const member = memberRes.data[0]
  if (!member) return { ok: false, message: '当前用户还不是这个小院成员' }

  await db.collection('space_members').doc(member._id).update({
    data: {
      avatar_url: avatarUrl,
      updated_at: new Date()
    }
  })

  return { ok: true, member: { ...member, avatar_url: avatarUrl } }
}
