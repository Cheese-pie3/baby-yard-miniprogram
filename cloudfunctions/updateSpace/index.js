const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

async function getMember(openid, spaceId) {
  if (!spaceId) return null
  const res = await db.collection('space_members').where({ openid, space_id: spaceId, status: 'active' }).limit(1).get()
  return res.data[0] || null
}

function isValidDate(value) {
  if (!value) return false
  const date = new Date(String(value).replace(/\./g, '-'))
  return !Number.isNaN(date.getTime())
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const spaceId = event.space_id || ''
  const babyName = String(event.baby_name || '').trim()
  const birthday = String(event.birthday || '').trim()
  const avatarText = String(event.avatar_text || '').trim()

  if (!spaceId) return { ok: false, message: '缺少小院 ID' }
  if (!babyName) return { ok: false, message: '请填写宝宝名字' }
  if (!isValidDate(birthday)) return { ok: false, message: '请选择正确的生日' }
  if (!avatarText) return { ok: false, message: '请填写小院图标' }

  const member = await getMember(wxContext.OPENID, spaceId)
  if (!member || member.role !== 'parent') return { ok: false, code: 'NO_PERMISSION', message: '只有父母可以修改宝宝资料。' }

  const data = {
    baby_name: babyName,
    birthday,
    avatar_text: avatarText.slice(0, 4),
    updated_by_openid: wxContext.OPENID,
    updated_at: new Date()
  }

  await db.collection('baby_spaces').doc(spaceId).update({ data })
  const spaceRes = await db.collection('baby_spaces').doc(spaceId).get()
  return { ok: true, space: spaceRes.data }
}
