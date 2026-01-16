const { request } = require('../../utils/request');

Page({
  data: {
    productId: null,
    product: null,
    myReview: null,
    reviews: [],
    sort: 'time',
    page: 1,
    pageSize: 10,
    total: 0,
    ratingX2: 8,
    content: '',
    loading: false,
    likedReviewIds: {}
  },
  onLoad(options) {
    this.setData({ productId: Number(options.productId) });
    this.fetchProduct();
    this.fetchMyReview();
    this.fetchReviews(true);
  },
  onReachBottom() {
    if (this.data.reviews.length >= this.data.total) {
      return;
    }
    this.fetchReviews(false);
  },
  switchSort(e) {
    const sort = e.currentTarget.dataset.sort;
    if (sort === this.data.sort) {
      return;
    }
    this.setData({ sort });
    this.fetchReviews(true);
  },
  fetchProduct() {
    return request({ url: `/products/${this.data.productId}` })
      .then((product) => this.setData({ product }))
      .catch((err) => wx.showToast({ title: err.message || '加载失败', icon: 'none' }));
  },
  fetchMyReview() {
    return request({ url: `/products/${this.data.productId}/my-review` })
      .then((review) => {
        if (review) {
          this.setData({
            myReview: review,
            ratingX2: review.ratingX2,
            content: review.content
          });
        }
      })
      .catch(() => {
        // ignore auth errors here
      });
  },
  fetchReviews(reset) {
    if (this.data.loading) {
      return Promise.resolve();
    }
    this.setData({ loading: true });
    const page = reset ? 1 : this.data.page + 1;
    return request({
      url: `/products/${this.data.productId}/reviews?sort=${this.data.sort}&page=${page}&pageSize=${this.data.pageSize}`
    })
      .then((data) => {
        this.setData({
          reviews: reset ? data.items : this.data.reviews.concat(data.items),
          page,
          total: data.total
        });
      })
      .catch((err) => wx.showToast({ title: err.message || '加载失败', icon: 'none' }))
      .finally(() => this.setData({ loading: false }));
  },
  decreaseRating() {
    const next = Math.max(2, this.data.ratingX2 - 1);
    this.setData({ ratingX2: next });
  },
  increaseRating() {
    const next = Math.min(10, this.data.ratingX2 + 1);
    this.setData({ ratingX2: next });
  },
  onContentInput(e) {
    this.setData({ content: e.detail.value });
  },
  submitReview() {
    const content = this.data.content.trim();
    if (this.data.ratingX2 < 2 || this.data.ratingX2 > 10) {
      wx.showToast({ title: '评分需在1-5之间', icon: 'none' });
      return;
    }
    if (content.length < 10 || content.length > 200) {
      wx.showToast({ title: '评价字数需10-200字', icon: 'none' });
      return;
    }

    request({
      url: `/products/${this.data.productId}/review`,
      method: 'POST',
      data: {
        ratingX2: this.data.ratingX2,
        content
      }
    })
      .then((review) => {
        this.setData({ myReview: review });
        wx.showToast({ title: '已提交', icon: 'success' });
        this.fetchProduct();
        this.fetchReviews(true);
      })
      .catch((err) => wx.showToast({ title: err.message || '提交失败', icon: 'none' }));
  },
  toggleLike(e) {
    const { id } = e.currentTarget.dataset;
    const likedMap = { ...this.data.likedReviewIds };
    const liked = likedMap[id];
    const method = liked ? 'DELETE' : 'POST';

    request({ url: `/reviews/${id}/like`, method })
      .then(() => {
        likedMap[id] = !liked;
        const reviews = this.data.reviews.map((item) => {
          if (item.id === id) {
            return {
              ...item,
              likeCount: item.likeCount + (liked ? -1 : 1)
            };
          }
          return item;
        });
        this.setData({ likedReviewIds: likedMap, reviews });
      })
      .catch((err) => wx.showToast({ title: err.message || '操作失败', icon: 'none' }));
  }
});
