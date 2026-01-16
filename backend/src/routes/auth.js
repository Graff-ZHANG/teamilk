const { badRequest, serverError } = require('../utils/errors');

async function authRoutes(fastify) {
  fastify.post('/auth/wechat/login', async (request) => {
    const { code } = request.body || {};
    const isMock = process.env.MOCK_WECHAT === '1';
    let openid;

    if (isMock) {
      const finalCode = code && code.trim() ? code.trim() : Math.random().toString(36).slice(2, 10);
      openid = `mock_${finalCode}`;
    } else {
      const appid = process.env.WX_APPID;
      const secret = process.env.WX_SECRET;
      if (!appid || !secret) {
        throw serverError('WX_APPID or WX_SECRET not configured.');
      }
      if (!code) {
        throw badRequest('Missing code.');
      }

      const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appid}&secret=${secret}&js_code=${code}&grant_type=authorization_code`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok || data.errcode) {
        throw serverError(`WeChat login failed: ${data.errmsg || 'unknown error'}`);
      }
      openid = data.openid;
    }

    const user = await fastify.prisma.user.upsert({
      where: { openid },
      update: {},
      create: {
        openid,
        nickname: '奶茶客',
        avatarUrl: 'https://dummyimage.com/100x100/eee/333&text=avatar'
      }
    });

    const token = fastify.jwt.sign({ userId: user.id, openid: user.openid });
    return { token, user };
  });
}

module.exports = authRoutes;
