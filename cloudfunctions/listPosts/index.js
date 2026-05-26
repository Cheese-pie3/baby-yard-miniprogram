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

async function withMediaURLs(posts) {
  const fileIds = []
  posts.forEach(post => {
    if (post.created_by_avatar_url) fileIds.push(post.created_by_avatar_url)
    ;(post.media_files || []).forEach(file => {
      if (file.file_id) fileIds.push(file.file_id)
      if (file.cover) fileIds.push(file.cover)
    })
  })
  const uniqueIds = [...new Set(fileIds)]
  if (!uniqueIds.length) return posts

  const urlRes = await cloud.getTempFileURL({ fileList: uniqueIds })
  const urlMap = {}
  ;(urlRes.fileList || []).forEach(file => {
    urlMap[file.fileID] = file.tempFileURL
  })

  return posts.map(post => ({
    ...post,
    created_by_avatar_url: urlMap[post.created_by_avatar_url] || post.created_by_avatar_url || '',
    media_files: (post.media_files || []).map(file => ({
      ...file,
      url: urlMap[file.file_id] || file.url || file.file_id,
      cover_url: urlMap[file.cover] || file.cover_url || file.cover || ''
    }))
  }))
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const onlyTimeline = event.onlyTimeline !== false
  const spaceId = event.space_id || ''
  const member = await getMember(openid, spaceId)
  if (!member) return { ok: true, posts: [], need_join: true }

  const where = { space_id: spaceId }
  if (onlyTimeline) where.sync_to_timeline = true

  const res = await db.collection('posts').where(where).orderBy('created_at', 'desc').limit(50).get()
  const visible = res.data.filter(post => canViewPost(member, post))
  const posts = []
  const authorOpenids = [...new Set(visible.map(post => post.created_by_openid).filter(Boolean))]
  const authorMap = {}

  for (const authorOpenid of authorOpenids) {
    const authorRes = await db.collection('space_members').where({ space_id: spaceId, openid: authorOpenid, status: 'active' }).limit(1).get()
    if (authorRes.data[0]) authorMap[authorOpenid] = authorRes.data[0]
  }

  for (const item of visible) {
    const commentsRes = await db.collection('comments').where({ post_id: item._id }).orderBy('created_at', 'asc').limit(20).get()
    const likesRes = await db.collection('likes').where({ post_id: item._id }).get()
    const myLike = likesRes.data.find(x => x.openid === openid)
    posts.push({
      ...item,
      created_by_relation: item.created_by_relation || (authorMap[item.created_by_openid] && authorMap[item.created_by_openid].relation) || '家人',
      created_by_role: item.created_by_role || (authorMap[item.created_by_openid] && authorMap[item.created_by_openid].role) || 'family',
      created_by_avatar_url: item.created_by_avatar_url || (authorMap[item.created_by_openid] && authorMap[item.created_by_openid].avatar_url) || '',
      visibility_text: visibilityText(item.visibility),
      comment_rule: '评论跟随动态可见范围',
      comments: commentsRes.data,
      like_count: likesRes.data.length,
      liked: !!myLike
    })
  }

  return { ok: true, posts: await withMediaURLs(posts) }
}
