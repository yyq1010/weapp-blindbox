Page({
  data: {
    winningIndexes: [1,8] // 存储中奖盲盒的索引（2个）
  },

  // 页面加载时，随机生成2个中奖盲盒的索引
  onLoad(options) {
    // 核心：接收 index 页面传过来的 userName
    if (options.userName) {
      // 解码特殊字符
      const nickName = decodeURIComponent(options.userName);
      this.setData({
        userName: nickName === '微信用户' ? '盲盒玩家' : nickName
      });
    }
    this.generateWinningBoxes();
  },

  // 生成2个不重复的中奖盲盒索引（核心逻辑）
  generateWinningBoxes() {
    const allIndexes = [0, 1, 2, 3, 4, 5, 6, 7, 8]; // 9个盲盒的索引
    const winningIndexes = [];
    
    // 随机选2个不重复的索引
    while (winningIndexes.length < 2) {
      // 生成0-8的随机数
      const randomIndex = Math.floor(Math.random() * allIndexes.length);
      // 取出随机索引对应的盲盒编号
      const boxNum = allIndexes[randomIndex];
      // 避免重复
      if (!winningIndexes.includes(boxNum)) {
        winningIndexes.push(boxNum);
      }
    }

    // 把中奖索引存入页面数据
    this.setData({
      winningIndexes
    }); 
  },

  // 点击盲盒格子的事件
  onBoxClick(e) {
    // 判断虚拟币是否够

    // 不够需要做任务或者退出

    // 获取点击的盲盒索引（0-8）
    const boxIndex = e.currentTarget.dataset.index;
    // 弹出点击提示
    wx.showToast({
      title: `你点击了盲盒${boxIndex + 1}`, 
      icon: 'none',
      duration: 1500
    });

    // 奖品列表（仅中奖盲盒会随机选一个）
    const rewards = ['玩偶', '卡片', '徽章', '贴纸', '钥匙扣', '明信片', '手办', '挂件', '立牌'];
    let tipTitle = '';
    let tipContent = '';

    // 判断当前盲盒是否中奖
    if (this.data.winningIndexes.includes(boxIndex)) {
      // 中奖：随机选一个奖品
      const randomReward = rewards[Math.floor(Math.random() * rewards.length)];
      tipTitle = '恭喜！';
      tipContent = `你抽到了：${randomReward}`;
    } else {
      // 未中奖：空盒提示
      tipTitle = '再接再厉';
      tipContent = '很遗憾，本次未抽到奖品～';
    }

    // 延迟显示结果（模拟开箱动画感）
    setTimeout(() => {
      wx.showModal({
        title: tipTitle,
        content: tipContent,
        showCancel: false
      });
    }, 1000);
  }
})