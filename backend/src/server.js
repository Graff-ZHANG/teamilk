require('dotenv').config();

const fastify = require('fastify')({
  logger: {
    transport: {
      target: 'pino-pretty'
    }
  }
});
const cors = require('@fastify/cors');
const { PrismaClient } = require('@prisma/client');
const jwtPlugin = require('./plugins/jwt');

const authRoutes = require('./routes/auth');
const shopRoutes = require('./routes/shops');
const productRoutes = require('./routes/products');
const reviewRoutes = require('./routes/reviews');

async function buildServer() {
  const prisma = new PrismaClient();

  fastify.decorate('prisma', prisma);

  fastify.register(cors, {
    origin: true
  });

  fastify.register(jwtPlugin);

  fastify.setErrorHandler((error, request, reply) => {
    const status = error.statusCode || 500;
    reply.status(status).send({
      message: error.message || 'Internal Server Error'
    });
  });

  fastify.register(authRoutes);
  fastify.register(shopRoutes);
  fastify.register(productRoutes);
  fastify.register(reviewRoutes);

  fastify.get('/health', async () => ({ status: 'ok' }));

  fastify.addHook('onClose', async () => {
    await prisma.$disconnect();
  });

  return fastify;
}

async function start() {
  const app = await buildServer();
  const port = Number(process.env.PORT) || 3000;
  await app.listen({ port, host: '0.0.0.0' });
  app.log.info(`Server running on http://0.0.0.0:${port}`);
}

start().catch((err) => {
  fastify.log.error(err);
  process.exit(1);
});
