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

function canPublish(member) {
  if (!member) return false
  return member.role === 'parent' || member.role === 'family' || member.can_post === true
}

function normalizeVisibility(member, visibility) {
  if (member.role === 'parent') return visibility || 'all'
  if (member.role === 'family') {
    if (member.side === 'father') return 'father'
    if (member.side === 'mother') return 'mother'
    return 'all'
  }
  return visibility || 'all'
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const now = new Date()
  const spaceId = event.space_id || ''
  const member = await getMember(openid, spaceId)

  if (!canPublish(member)) return permissionError('当前身份不能发布动态。')
  if (member.role !== 'parent' && event.type === 'milestone') return permissionError('纪念事件仍由父母发布。')

  const visibility = normalizeVisibility(member, event.visibility)

  const post = {
    space_id: spaceId,
    type: event.type || 'daily',
    title: event.title || '宝宝的新动态',
    content: event.content || '',
    milestone_date: event.milestone_date || null,
    media_files: event.media_files || [],
    visibility,
    comment_setting: event.comment_setting || 'open',
    sync_to_timeline: event.sync_to_timeline !== false,
    created_by_openid: openid,
    created_by_role: member.role || 'family',
    created_by_relation: member.relation || '',
    created_by_avatar_url: member.avatar_url || '',
    created_at: now,
    created_at_text: '刚刚'
  }

  const res = await db.collection('posts').add({ data: post })
  return { ok: true, post_id: res._id, post }
}
