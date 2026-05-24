# 宝宝小院体验与部署步骤

## 1. 导入项目

打开微信开发者工具，选择“导入项目”，项目目录选择：

```text
D:\baby-yard
```

确认配置：

- 小程序 AppID：`wx6591cb3e4b15f1d3`
- 小程序目录：`miniprogram/`
- 云函数目录：`cloudfunctions/`
- 云环境：`cloud1-d7gq72rjv1d435283`

## 2. 创建云数据库集合

在云开发控制台创建：

```text
users
baby_spaces
space_members
join_requests
posts
comments
likes
care_types
care_records
supplies
purchase_records
```

## 3. 上传并部署云函数

右键 `cloudfunctions` 下的每个云函数，选择“上传并部署：云端安装依赖”。重点确认以下函数已经部署：

```text
login
createSpace
getCurrentSpace
getMyRole
findSpaceByInviteCode
submitJoinRequest
listJoinRequests
reviewJoinRequest
createPost
listPosts
createComment
toggleLike
createCareRecord
listCareRecords
deleteCareRecord
createSupply
listSupplies
deleteSupply
createPurchaseRecord
listPurchaseRecords
deletePurchaseRecord
```

## 4. 父母首次体验

1. 编译小程序。
2. 进入创建小院页，填写宝宝昵称、生日和邀请码。
3. 创建成功后进入首页。
4. 在“家人”页复制邀请码，发给家人。

## 5. 家人加入体验

1. 家人打开小程序。
2. 点击“输入邀请码加入”。
3. 输入父母提供的邀请码。
4. 选择与宝宝的关系，提交申请。
5. 父母在“家人”页进入加入申请，审核通过。
6. 家人重新进入小程序后即可查看动态和纪念。

## 6. 如果体验异常

- 页面还显示旧内容：点击“清缓存并编译”。
- 删除失败：确认 `deleteCareRecord`、`deleteSupply`、`deletePurchaseRecord` 已部署。
- 云函数失败：确认云环境 ID 和数据库集合是否正确。
- 家人看不到内容：确认父母已审核通过，且动态可见范围包含该家人身份。
