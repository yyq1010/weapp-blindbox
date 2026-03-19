// 云函数 getOpenId/index.js
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  return {
    openid: wxContext.OPENID, // 用户唯一标识（每个用户在你的小程序中唯一）
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID // 跨小程序/公众号唯一（需绑定微信开放平台）
  };
};