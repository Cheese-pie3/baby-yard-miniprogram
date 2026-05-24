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
    return permissionError('只有父母或育儿嫂可以更新库存。')
  }

  const quantity = Number(event.current_quantity || 0)
  const unitPrice = Number(event.unit_price || 0)
  const stockValue = event.stock_value !== undefined && event.stock_value !== '' ? Number(event.stock_value) : quantity * unitPrice
  const supply = {
    space_id: spaceId,
    name: event.name || '奶粉',
    icon: event.icon || '物',
    current_quantity: quantity,
    unit: event.unit || '件',
    unit_price: unitPrice,
    stock_value: stockValue,
    estimated_days: event.estimated_days || '',
    status: event.status || '正常',
    updated_by_openid: wxContext.OPENID,
    updated_at: now,
    created_at: now
  }

  const res = await db.collection('supplies').add({ data: supply })
  return { ok: true, supply_id: res._id, supply }
}
