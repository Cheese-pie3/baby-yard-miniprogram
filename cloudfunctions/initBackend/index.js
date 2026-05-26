const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

const collections = [
  'users',
  'baby_spaces',
  'space_members',
  'join_requests',
  'posts',
  'comments',
  'likes',
  'care_types',
  'care_records',
  'supplies',
  'purchase_records'
]

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const now = new Date()
  const initDoc = {
    type: 'backend_schema_init',
    collections,
    note: '宝宝小院后端地基检查：请在云开发控制台确认这些集合存在，然后再体验登录、发布、上传、权限和记录功能。',
    openid: wxContext.OPENID,
    created_at: now
  }

  try {
    await db.collection('baby_spaces').limit(1).get()
    return { ok: true, message: '后端地基检查完成，未写入示例数据。', initDoc }
  } catch (e) {
    return { ok: false, message: '请先在云开发控制台创建 baby_spaces 集合。', collections, error: e.message }
  }
}
