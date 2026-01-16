const { request } = require('../../utils/request');

Page({
  data: {
    shopId: null,
    shop: null,
    products: [],
    sort: 'rating',
    page: 1,
    pageSize: 10,
    total: 0,
    loading: false
  },
  onLoad(options) {
    this.setData({ shopId: Number(options.shopId) });
    this.fetchShop();
    this.fetchProducts(true);
  },
  onReachBottom() {
    if (this.data.products.length >= this.data.total) {
      return;
    }
    this.fetchProducts(false);
  },
  switchSort(e) {
    const sort = e.currentTarget.dataset.sort;
    if (sort === this.data.sort) {
      return;
    }
    this.setData({ sort });
    this.fetchProducts(true);
  },
  fetchShop() {
    return request({ url: `/shops/${this.data.shopId}` })
      .then((shop) => this.setData({ shop }))
      .catch((err) => {
        wx.showToast({ title: err.message || '加载失败', icon: 'none' });
      });
  },
  fetchProducts(reset) {
    if (this.data.loading) {
      return Promise.resolve();
    }
    this.setData({ loading: true });
    const page = reset ? 1 : this.data.page + 1;
    return request({
      url: `/shops/${this.data.shopId}/products?sort=${this.data.sort}&page=${page}&pageSize=${this.data.pageSize}`
    })
      .then((data) => {
        this.setData({
          products: reset ? data.items : this.data.products.concat(data.items),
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
  goProduct(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/product/index?productId=${id}` });
  }
});
