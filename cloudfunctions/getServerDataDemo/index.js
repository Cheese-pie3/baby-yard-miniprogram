const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async () => {
  return db.collection('perm4').where({ _openid: 'server' }).limit(1).get()
}
