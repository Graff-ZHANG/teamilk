const getBaseUrl = () => getApp().globalData.baseUrl;

function request({ url, method = 'GET', data, retry = true }) {
  const token = wx.getStorageSync('token');

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${getBaseUrl()}${url}`,
      method,
      data,
      header: {
        Authorization: token ? `Bearer ${token}` : ''
      },
      success: (res) => {
        if (res.statusCode === 401 && retry) {
          return relogin().then(() => {
            return request({ url, method, data, retry: false }).then(resolve).catch(reject);
          });
        }
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          reject(res.data || { message: '请求失败' });
        }
      },
      fail: reject
    });
  });
}

function relogin() {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (loginRes) => {
        request({
          url: '/auth/wechat/login',
          method: 'POST',
          data: { code: loginRes.code },
          retry: false
        })
          .then((data) => {
            wx.setStorageSync('token', data.token);
            wx.setStorageSync('user', data.user);
            resolve(data);
          })
          .catch(reject);
      },
      fail: reject
    });
  });
}

module.exports = {
  request
};
