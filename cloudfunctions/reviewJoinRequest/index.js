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
  const now = new Date()
  const requestId = event.request_id
  const action = event.action || 'approved'
  const finalRole = event.final_role || ''
  const finalSide = event.final_side || 'both'

  if (!requestId) return { ok: false, message: '缺少申请 ID' }

  const reqRes = await db.collection('join_requests').doc(requestId).get()
  const req = reqRes.data
  const reviewer = await getMember(wxContext.OPENID, req.space_id)
  if (!reviewer || reviewer.role !== 'parent') return permissionError('只有父母管理员可以审核成员。')

  const role = finalRole || req.role_requested || ((req.relation === '爸爸' || req.relation === '妈妈') ? 'parent' : 'family')
  const side = role === 'parent' ? 'both' : (role === 'caregiver' ? 'caregiver' : finalSide)

  await db.collection('join_requests').doc(requestId).update({
    data: { status: action, final_role: role, final_side: side, reviewed_by_openid: wxContext.OPENID, reviewed_at: now }
  })

  if (action === 'approved') {
    const permissions = {
      parent: { can_view_care: true, can_edit_care: true, can_view_expense: true, can_post: true, can_comment: true },
      caregiver: { can_view_care: true, can_edit_care: true, can_view_expense: false, can_post: false, can_comment: false },
      family: { can_view_care: false, can_edit_care: false, can_view_expense: false, can_post: false, can_comment: true }
    }[role] || { can_view_care: false, can_edit_care: false, can_view_expense: false, can_post: false, can_comment: true }

    const existed = await db.collection('space_members').where({ space_id: req.space_id, openid: req.openid }).limit(1).get()
    const memberData = { space_id: req.space_id, openid: req.openid, relation: req.relation, role, side, ...permissions, status: 'active', updated_at: now }

    if (existed.data.length) {
      await db.collection('space_members').doc(existed.data[0]._id).update({ data: memberData })
    } else {
      await db.collection('space_members').add({ data: { ...memberData, created_at: now } })
    }
  }

  return { ok: true, action, role, side }
}
