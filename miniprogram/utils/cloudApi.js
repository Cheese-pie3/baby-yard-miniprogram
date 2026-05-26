function call(name, data = {}) {
  return wx.cloud.callFunction({
    name,
    data
  }).then(res => res.result)
}

function login() { return call('login') }
function getMyRole(payload = {}) { return call('getMyRole', payload) }

function createSpace(payload) { return call('createSpace', payload) }
function updateSpace(payload) { return call('updateSpace', payload) }
function getCurrentSpace(payload) { return call('getCurrentSpace', payload) }
function findSpaceByInviteCode(payload) { return call('findSpaceByInviteCode', payload) }
function getTempFileURL(payload) { return call('getTempFileURL', payload) }

function createPost(payload) { return call('createPost', payload) }
function listPosts(payload) { return call('listPosts', payload) }

function createComment(payload) { return call('createComment', payload) }
function toggleLike(payload) { return call('toggleLike', payload) }

function submitJoinRequest(payload) { return call('submitJoinRequest', payload) }
function listJoinRequests(payload) { return call('listJoinRequests', payload) }
function reviewJoinRequest(payload) { return call('reviewJoinRequest', payload) }
function listMembers(payload) { return call('listMembers', payload) }
function updateMemberProfile(payload) { return call('updateMemberProfile', payload) }

function createCareRecord(payload) { return call('createCareRecord', payload) }
function listCareRecords(payload) { return call('listCareRecords', payload) }
function deleteCareRecord(payload) { return call('deleteCareRecord', payload) }

function createSupply(payload) { return call('createSupply', payload) }
function listSupplies(payload) { return call('listSupplies', payload) }
function deleteSupply(payload) { return call('deleteSupply', payload) }

function createPurchaseRecord(payload) { return call('createPurchaseRecord', payload) }
function listPurchaseRecords(payload) { return call('listPurchaseRecords', payload) }
function deletePurchaseRecord(payload) { return call('deletePurchaseRecord', payload) }

module.exports = {
  login,
  getMyRole,
  createSpace,
  updateSpace,
  getCurrentSpace,
  findSpaceByInviteCode,
  getTempFileURL,
  createPost,
  listPosts,
  createComment,
  toggleLike,
  submitJoinRequest,
  listJoinRequests,
  reviewJoinRequest,
  listMembers,
  updateMemberProfile,
  createCareRecord,
  listCareRecords,
  deleteCareRecord,
  createSupply,
  listSupplies,
  deleteSupply,
  createPurchaseRecord,
  listPurchaseRecords,
  deletePurchaseRecord
}



