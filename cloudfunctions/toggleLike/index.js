const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

async function getMember(openid, spaceId) {
  if (!spaceId) return null
  const res = await db.collection('space_members').where({ openid, space_id: spaceId, status: 'active' }).limit(1).get()
  return res.data[0] || null
}

function canViewPost(member, post) {
  if (!member || !post) return false
  if (member.role === 'parent') return true
  if (post.visibility === 'all') return member.role === 'family' || member.role === 'caregiver'
  if (post.visibility === 'father') return member.role === 'family' && member.side === 'father'
  if (post.visibility === 'mother') return member.role === 'family' && member.side === 'mother'
  if (post.visibility === 'parents_only') return member.role === 'parent'
  return false
}

function permissionError(message = '没有权限') {
  return { ok: false, code: 'NO_PERMISSION', message }
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const now = new Date()
  if (!event.post_id) return { ok: false, message: '缺少动态 ID' }

  const postRes = await db.collection('posts').doc(event.post_id).get()
  const post = postRes.data
  const member = await getMember(openid, post.space_id)
  if (!canViewPost(member, post)) return permissionError('你无权点赞这条动态。')

  const existed = await db.collection('likes').where({ post_id: event.post_id, openid }).get()
  if (existed.data.length) {
    await db.collection('likes').doc(existed.data[0]._id).remove()
    return { ok: true, liked: false }
  }

  await db.collection('likes').add({ data: { post_id: event.post_id, space_id: post.space_id, openid, created_at: now } })
  return { ok: true, liked: true }
}
