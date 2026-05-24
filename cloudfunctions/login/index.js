const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const now = new Date()

  const existed = await db.collection('users').where({ openid }).get()
  if (existed.data.length) {
    await db.collection('users').doc(existed.data[0]._id).update({
      data: { last_login_at: now }
    })
    return { ok: true, openid, user: existed.data[0] }
  }

  const user = {
    openid,
    nickname: event.nickname || '',
    avatar: event.avatar || '',
    created_at: now,
    last_login_at: now
  }

  const res = await db.collection('users').add({ data: user })
  return { ok: true, openid, user: { _id: res._id, ...user } }
}
