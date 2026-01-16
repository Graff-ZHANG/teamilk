const { request } = require('../../utils/request');

Page({
  data: {
    keyword: '',
    shops: [],
    page: 1,
    pageSize: 10,
    total: 0,
    loading: false
  },
  onLoad() {
    this.fetchShops(true);
  },
  onPullDownRefresh() {
    this.fetchShops(true).finally(() => wx.stopPullDownRefresh());
  },
  onReachBottom() {
    if (this.data.shops.length >= this.data.total) {
      return;
    }
    this.fetchShops(false);
  },
  onKeywordInput(e) {
    this.setData({ keyword: e.detail.value });
  },
  onSearch() {
    this.fetchShops(true);
  },
  fetchShops(reset) {
    if (this.data.loading) {
      return Promise.resolve();
    }
    this.setData({ loading: true });
    const page = reset ? 1 : this.data.page + 1;
    return request({
      url: `/shops?keyword=${encodeURIComponent(this.data.keyword)}&page=${page}&pageSize=${this.data.pageSize}`
    })
      .then((data) => {
        this.setData({
          shops: reset ? data.items : this.data.shops.concat(data.items),
          page,
          total: data.total
        });
      })
      .catch((err) => {
        wx.showToast({ title: err.message || '加载失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ loading: false });
      });
  },
  goShop(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/shop/index?shopId=${id}` });
  }
});
