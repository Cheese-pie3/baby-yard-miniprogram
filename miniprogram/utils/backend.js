// 宝宝小院后端权限工具函数。
function canViewPost(member, post) {
  if (!member || !post) return false
  if (member.role === 'parent') return true
  if (post.visibility === 'all') return ['family', 'viewer', 'caregiver'].includes(member.role)
  if (post.visibility === 'father') return member.side === 'father'
  if (post.visibility === 'mother') return member.side === 'mother'
  if (post.visibility === 'parents_only') return member.role === 'parent'
  return false
}

function canViewComment(member, post) {
  return canViewPost(member, post)
}

module.exports = {
  canViewPost,
  canViewComment
}
