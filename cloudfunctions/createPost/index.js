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

function visibilityText(value) {
  if (value === 'all') return '双方家庭可见'
  if (value === 'father') return '爸爸家可见'
  if (value === 'mother') return '妈妈家可见'
  if (value === 'parents_only') return '仅父母可见'
  return value || '双方家庭可见'
}

function permissionError(message = '没有权限') {
  return { ok: false, code: 'NO_PERMISSION', message }
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const now = new Date()
  const spaceId = event.space_id || ''
  const member = await getMember(openid, spaceId)

  if (!member || member.role !== 'parent') return permissionError('只有父母管理员可以发布动态和纪念。')

  const post = {
    space_id: spaceId,
    type: event.type || 'daily',
    title: event.title || '可颂的新动态',
    content: event.content || '',
    milestone_date: event.milestone_date || null,
    media_files: event.media_files || [],
    visibility: event.visibility || 'all',
    comment_setting: event.comment_setting || 'open',
    sync_to_timeline: event.sync_to_timeline !== false,
    created_by_openid: openid,
    created_at: now,
    created_at_text: '刚刚'
  }

  const res = await db.collection('posts').add({ data: post })
  return { ok: true, post_id: res._id, post }
}
