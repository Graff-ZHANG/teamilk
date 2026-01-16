const fp = require('fastify-plugin');

async function jwtPlugin(fastify) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('Missing JWT_SECRET in environment.');
  }
  fastify.register(require('@fastify/jwt'), {
    secret
  });
}

module.exports = fp(jwtPlugin);
