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
  if (!event.content) return { ok: false, message: '评论不能为空' }

  const postRes = await db.collection('posts').doc(event.post_id).get()
  const post = postRes.data
  const member = await getMember(openid, post.space_id)

  if (!canViewPost(member, post)) return permissionError('你无权评论这条动态。')
  if (post.comment_setting === 'closed') return permissionError('这条动态已关闭评论。')
  if (post.comment_setting === 'parents_only' && member.role !== 'parent') return permissionError('这条动态仅父母可以评论。')
  if (member.can_comment === false) return permissionError('当前身份不能评论。')

  const comment = { post_id: event.post_id, space_id: post.space_id, openid, nickname: event.nickname || member.relation || '家人', content: event.content, created_at: now }
  const res = await db.collection('comments').add({ data: comment })
  return { ok: true, comment_id: res._id, comment }
}
