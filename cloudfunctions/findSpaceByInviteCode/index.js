const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

function normalizeInviteCode(code) {
  return String(code || '').trim().toUpperCase()
}

exports.main = async (event, context) => {
  const inviteCode = normalizeInviteCode(event.invite_code)
  if (!inviteCode) return { ok: false, message: '请填写邀请码' }

  const res = await db.collection('baby_spaces').where({ invite_code: inviteCode }).limit(1).get()
  if (!res.data.length) return { ok: false, message: '没有找到对应的小院，请检查邀请码' }

  const space = res.data[0]
  return { ok: true, space_id: space._id, baby_name: space.baby_name, birthday: space.birthday, invite_code: space.invite_code, space }
}
