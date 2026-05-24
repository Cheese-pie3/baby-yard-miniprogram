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
  const recordId = event.record_id || ''

  if (!recordId) return { ok: false, code: 'MISSING_ID', message: '\u7f3a\u5c11\u7167\u62a4\u8bb0\u5f55 ID' }

  const member = await getMember(wxContext.OPENID, spaceId)
  if (!member || !(member.role === 'parent' || member.role === 'caregiver') || member.can_edit_care === false) {
    return permissionError('\u53ea\u6709\u7236\u6bcd\u6216\u80b2\u513f\u5ac2\u53ef\u4ee5\u5220\u9664\u7167\u62a4\u8bb0\u5f55\u3002')
  }

  const recordRes = await db.collection('care_records').doc(recordId).get().catch(() => null)
  const record = recordRes && recordRes.data
  if (!record || record.space_id !== spaceId) {
    return { ok: false, code: 'NOT_FOUND', message: '\u8bb0\u5f55\u4e0d\u5b58\u5728\u6216\u4e0d\u5c5e\u4e8e\u5f53\u524d\u5c0f\u9662' }
  }

  await db.collection('care_records').doc(recordId).remove()
  return { ok: true }
}
