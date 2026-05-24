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
  const spaceId = event.space_id || ''
  const member = await getMember(wxContext.OPENID, spaceId)

  if (!member || !(member.role === 'parent' || member.role === 'caregiver') || member.can_edit_care === false) {
    return permissionError('只有父母或育儿嫂可以记录照护。')
  }

  const record = {
    space_id: spaceId,
    type: event.type || '喝奶',
    icon: event.icon || '奶',
    value: event.value || '',
    unit: event.unit || '',
    note: event.note || '',
    extra_fields: event.extra_fields || {},
    recorded_by_openid: wxContext.OPENID,
    recorded_by_name: event.recorded_by_name || member.relation || '当前用户',
    recorded_at: event.recorded_at || now,
    created_at: now
  }

  const res = await db.collection('care_records').add({ data: record })
  return { ok: true, record_id: res._id, record }
}
