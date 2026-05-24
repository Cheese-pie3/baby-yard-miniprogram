const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event) => {
  if (event.action === 'getWXACode') {
    const { result } = await cloud.openapi.wxacode.getUnlimited({ scene: event.scene || 'x=1' })
    return `data:${result.contentType};base64,${result.buffer.toString('base64')}`
  }
  return { ok: true, message: 'openapi 云函数已连接。' }
}
