const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

async function getMember(openid, spaceId) {
  if (!spaceId) return null
  const res = await db.collection('space_members')
    .where({ openid, space_id: spaceId, status: 'active' })
    .limit(1)
    .get()
  return res.data[0] || null
}

function permissionError(message = '没有权限') {
  return { ok: false, code: 'NO_PERMISSION', message }
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const spaceId = event.space_id || ''
  const supplyId = event.supply_id || ''

  if (!supplyId) return { ok: false, code: 'MISSING_ID', message: '缺少库存 ID' }

  const member = await getMember(wxContext.OPENID, spaceId)
  if (!member || !(member.role === 'parent' || member.role === 'caregiver') || member.can_edit_care === false) {
    return permissionError('只有父母或育儿嫂可以删除库存。')
  }

  const recordRes = await db.collection('supplies').doc(supplyId).get().catch(() => null)
  const record = recordRes && recordRes.data
  if (!record || record.space_id !== spaceId) {
    return { ok: false, code: 'NOT_FOUND', message: '库存不存在或不属于当前小院' }
  }

  await db.collection('supplies').doc(supplyId).remove()
  return { ok: true }
}
