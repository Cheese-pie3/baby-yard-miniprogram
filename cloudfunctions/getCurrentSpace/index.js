const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const spaceId = event.space_id || ''
  if (!spaceId) return { ok: false, message: '缺少小院 ID' }

  try {
    const res = await db.collection('baby_spaces').doc(spaceId).get()
    return { ok: true, space: res.data }
  } catch (e) {
    return { ok: false, message: '未找到宝宝小院', error: e.message }
  }
}
