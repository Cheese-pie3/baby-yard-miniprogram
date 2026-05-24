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

  if (!member || member.role !== 'parent' || member.can_view_expense === false) {
    return permissionError('只有父母管理员可以记录购买开支。')
  }

  const quantity = Number(event.quantity || 0)
  const unitPrice = Number(event.unit_price || 0)
  const totalPrice = event.total_price !== undefined && event.total_price !== '' ? Number(event.total_price) : quantity * unitPrice
  const record = {
    space_id: spaceId,
    item_name: event.item_name || '尿不湿',
    quantity,
    unit: event.unit || '件',
    unit_price: unitPrice,
    total_price: totalPrice,
    buyer_name: event.buyer_name || member.relation || '',
    buyer_openid: wxContext.OPENID,
    purchase_date: event.purchase_date || '',
    note: event.note || '',
    created_at: now
  }

  const res = await db.collection('purchase_records').add({ data: record })
  return { ok: true, purchase_id: res._id, record }
}
