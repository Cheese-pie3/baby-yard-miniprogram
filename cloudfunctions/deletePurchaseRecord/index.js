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

function permissionError(message = '\u6ca1\u6709\u6743\u9650') {
  return { ok: false, code: 'NO_PERMISSION', message }
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const spaceId = event.space_id || ''
  const purchaseId = event.purchase_id || ''

  if (!purchaseId) return { ok: false, code: 'MISSING_ID', message: '\u7f3a\u5c11\u8d2d\u4e70\u8bb0\u5f55 ID' }

  const member = await getMember(wxContext.OPENID, spaceId)
  if (!member || member.role !== 'parent' || member.can_view_expense === false) {
    return permissionError('\u53ea\u6709\u7236\u6bcd\u7ba1\u7406\u5458\u53ef\u4ee5\u5220\u9664\u8d2d\u4e70\u8bb0\u5f55\u3002')
  }

  const recordRes = await db.collection('purchase_records').doc(purchaseId).get().catch(() => null)
  const record = recordRes && recordRes.data
  if (!record || record.space_id !== spaceId) {
    return { ok: false, code: 'NOT_FOUND', message: '\u8bb0\u5f55\u4e0d\u5b58\u5728\u6216\u4e0d\u5c5e\u4e8e\u5f53\u524d\u5c0f\u9662' }
  }

  await db.collection('purchase_records').doc(purchaseId).remove()
  return { ok: true }
}
