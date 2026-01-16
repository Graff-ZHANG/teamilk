const { unauthorized } = require('../utils/errors');

async function auth(request, reply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    throw unauthorized('Unauthorized');
  }
}

module.exports = {
  auth
};
