function getRoleText(role) {
  if (role === 'parent') return '父母'
  if (role === 'caregiver') return '育儿嫂'
  if (role === 'family') return '家人'
  return '访客'
}

function getHomeMode(role) {
  if (role === 'parent') return 'parent'
  if (role === 'caregiver') return 'caregiver'
  return 'elder'
}

function canViewCare(role) { return role === 'parent' || role === 'caregiver' }
function canViewExpense(role) { return role === 'parent' }
function canManageFamily(role) { return role === 'parent' }
function canPublish(role) { return role === 'parent' }

function canViewPost(member, post) {
  if (!member || !post) return false
  if (member.role === 'parent') return true
  if (post.visibility === 'all') return member.role === 'family' || member.role === 'caregiver'
  if (post.visibility === 'father') return member.side === 'father'
  if (post.visibility === 'mother') return member.side === 'mother'
  if (post.visibility === 'parents_only') return member.role === 'parent'
  return false
}

function canViewComment(member, post) { return canViewPost(member, post) }

module.exports = { getRoleText, getHomeMode, canViewCare, canViewExpense, canManageFamily, canPublish, canViewPost, canViewComment }
