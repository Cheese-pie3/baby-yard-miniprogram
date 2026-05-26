const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

async function getMember(openid, spaceId) {
  if (!spaceId) return null
  const res = await db.collection('space_members').where({ openid, space_id: spaceId, status: 'active' }).limit(1).get()
  return res.data[0] || null
}

function canSeeMember(viewer, member) {
  if (!viewer || !member) return false
  if (viewer.role === 'parent') return true
  if (viewer.role === 'caregiver') return member.role === 'caregiver' && member.openid === viewer.openid
  if (viewer.role === 'family') {
    return member.role === 'family' && member.side === viewer.side
  }
  return false
}

function roleText(role) {
  if (role === 'parent') return '父母'
  if (role === 'caregiver') return '育儿嫂'
  if (role === 'family') return '家人'
  return '成员'
}

function groupName(member) {
  if (member.role === 'parent') return '父母 / 管理员'
  if (member.role === 'caregiver') return '育儿嫂'
  if (member.side === 'father') return '爸爸家'
  if (member.side === 'mother') return '妈妈家'
  return '其他家人'
}

function avatarText(member) {
  const relation = String(member.relation || roleText(member.role))
  return relation.slice(0, 1) || '家'
}

async function withAvatarURLs(groups) {
  const fileIds = []
  groups.forEach(group => {
    ;(group.members || []).forEach(member => {
      if (member.avatar_url) fileIds.push(member.avatar_url)
    })
  })
  const uniqueIds = [...new Set(fileIds)]
  if (!uniqueIds.length) return groups

  const urlRes = await cloud.getTempFileURL({ fileList: uniqueIds })
  const urlMap = {}
  ;(urlRes.fileList || []).forEach(file => {
    urlMap[file.fileID] = file.tempFileURL
  })

  return groups.map(group => ({
    ...group,
    members: (group.members || []).map(member => ({
      ...member,
      avatar_url: urlMap[member.avatar_url] || member.avatar_url || ''
    }))
  }))
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const spaceId = event.space_id || ''
  if (!spaceId) return { ok: false, message: '缺少小院 ID' }

  const viewer = await getMember(wxContext.OPENID, spaceId)
  if (!viewer) return { ok: true, groups: [], need_join: true }

  const res = await db.collection('space_members').where({ space_id: spaceId, status: 'active' }).limit(100).get()
  const visibleMembers = res.data.filter(member => canSeeMember(viewer, member))
  const groupMap = {}

  visibleMembers.forEach(member => {
    const name = groupName(member)
    if (!groupMap[name]) groupMap[name] = []
    groupMap[name].push({
      id: member._id,
      name: member.relation || roleText(member.role),
      avatar: avatarText(member),
      avatar_url: member.avatar_url || '',
      role: roleText(member.role),
      desc: member.role === 'parent' ? '可看全部内容、管理成员、确认加入申请' : '已通过申请加入宝宝小院',
      side: member.side || 'both'
    })
  })

  const order = ['父母 / 管理员', '育儿嫂', '爸爸家', '妈妈家', '其他家人']
  const groups = order
    .filter(name => groupMap[name] && groupMap[name].length)
    .map(name => ({ name, members: groupMap[name] }))

  return { ok: true, groups: await withAvatarURLs(groups), viewer }
}
