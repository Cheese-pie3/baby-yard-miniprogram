const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event) => {
  const fileList = event.fileIdList || []
  const result = await cloud.getTempFileURL({ fileList })
  return result.fileList
}
