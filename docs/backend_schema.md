# 宝宝小院后端数据结构

## users
保存微信用户基础信息。

```json
{
  "_id": "user_id",
  "openid": "微信 openid",
  "nickname": "用户昵称",
  "avatar": "头像",
  "created_at": "创建时间"
}
```

## baby_spaces
每个宝宝对应一个小院。

```json
{
  "_id": "space_id",
  "baby_name": "可颂",
  "birthday": "2026-03-01",
  "avatar_text": "宝",
  "invite_code": "KS1205",
  "created_by_openid": "openid",
  "created_at": "创建时间"
}
```

## space_members
保存成员身份和权限。

```json
{
  "space_id": "space_id",
  "openid": "openid",
  "relation": "外婆",
  "role": "parent / caregiver / family",
  "side": "father / mother / both / caregiver",
  "can_view_care": false,
  "can_edit_care": false,
  "can_view_expense": false,
  "can_post": false,
  "can_comment": true,
  "status": "active"
}
```

## join_requests
家人通过邀请码提交加入申请，父母审核后写入 `space_members`。

## posts
统一保存普通动态和纪念事件。纪念事件使用 `type = milestone`，动态页通过 `sync_to_timeline` 控制是否展示。

## comments / likes
评论和点赞跟随动态可见范围，谁能看到动态，谁就能看到对应评论。

## care_records
保存照护记录，例如喝奶、睡眠、换尿布、外出等。

## supplies
保存库存记录，例如奶粉、尿不湿、湿巾等。

## purchase_records
保存购买记录，用于计算月度开支。购买记录和库存分开保存，避免库存调整影响历史开支。
