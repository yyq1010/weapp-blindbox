// 获取全局 App 实例
const app = getApp()

Page({
  // 页面初始数据
  data: {
    welcomeText: 'Hello 欢迎来到盲盒世界！',
    userName: ''
  },

  // 页面加载时执行
  onLoad() {
    // 从全局数据中获取用户名
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        userName: userInfo.nickName || '小程序开发者'
      });
    }
  },

  onShow() {
    this.getUserName(); // 每次显示页面都重新读取
  },


  getUserName() {
    const userInfo = wx.getStorageSync('userInfo');
    // 兼容授权接口和手动填写的情况
    const nickName = (userInfo && userInfo.nickName) || '';
    this.setData({
      userName: nickName
    }); 
  },


  // 在 index.js 或需要的页面中
getUserOpenId() {
  wx.cloud.callFunction({
    name: 'getOpenId', // 云函数名称
    success: (res) => {
      const openid = res.result.openid; // 用户唯一标识
      console.log('用户唯一OpenID：', openid);
      // 把 openid 作为数据库中用户的唯一ID（替代之前的 user123456）
      this.setData({
        userId: openid // 保存到页面数据，后续写入数据库
      });
      // 调用初始化虚拟币方法（用 openid 作为 user_id）
      this.initUserCoin(openid);
    },
    fail: (err) => {
      console.error('获取OpenID失败：', err);
    }
  });
},

// 改造初始化虚拟币方法（参数改为 openid）
initUserCoin(openid) {
  const db = wx.cloud.database();
  db.collection('blindbox').where({
    user_id: openid // 用 OpenID 作为唯一标识
  }).get({
    success: (res) => {
      if (res.data.length === 0) {
        // 初始化用户虚拟币
        db.collection('blindbox_user').add({
          data: {
            user_id: openid, // 唯一标识
            available_coins: 100, // 初始虚拟币
          }
        });
      }
    }
  });
},

  // 自定义点击事件：跳转到盲盒首页
  onClickBtn() { 
    // 1. 先检查本地缓存中的授权信息
    const userInfo = wx.getStorageSync('userInfo');

    this.getUserOpenId();

    if (userInfo) {
      console.log("======"+userInfo.nickName)
      // 已授权：直接跳转
      this.jumpToBlindbox();
      return;
    }
    
    

     // 2. 未授权：发起授权请求（微信规范接口）
     wx.getUserProfile({
      desc: '用于使用盲盒抽取功能', // 授权说明（必填）
      success: (res) => {
        // 授权成功：保存用户信息到缓存，再跳转
        wx.setStorageSync('userInfo', res.userInfo); 
        this.setData({
          userName: res.nickName
        });
        this.jumpToBlindbox();
      },
      fail: (err) => {
        console.log('授权失败 err：', err); // 新增日志
          // 分情况提示失败原因
          if (err.errMsg.includes('user deny')) {
            // 用户主动拒绝授权
            wx.showModal({
              title: '授权提示',
              content: '拒绝授权将无法使用盲盒功能，是否重新授权？',
              confirmText: '重新授权',
              cancelText: '取消',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  this.onClickBtn(); // 重新触发授权
                }
              }
            });
          } else {
            // 其他错误（如接口调用失败）
            wx.showToast({
              title: `授权失败：${err.errMsg}`,
              icon: 'none',
              duration: 3000
            });
            console.error('授权错误详情：', err);
          }
        }
      });
  },

    // 跳转盲盒页面的通用方法（抽离复用）
    jumpToBlindbox() {
      wx.showToast({
        title: '授权成功，前往盲盒页面！',
        icon: 'success',
        duration: 1000
      });

      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/blindbox/blindbox?userName='+this.data.userName,
          fail: (err) => {
            console.error('跳转失败：', err);
            wx.showToast({
              title: '跳转失败，请重试',
              icon: 'none'
            });
          }
        });
      }, 1000);
    }


})