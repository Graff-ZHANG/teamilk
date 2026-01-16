const { notFound } = require('../utils/errors');

function parsePage(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(query.pageSize) || 10));
  return { page, pageSize };
}

async function shopRoutes(fastify) {
  fastify.get('/shops', async (request) => {
    const { keyword = '', sort = 'hot' } = request.query;
    const { page, pageSize } = parsePage(request.query);

    const where = keyword
      ? { name: { contains: keyword, mode: 'insensitive' } }
      : {};

    const orderBy = sort === 'hot'
      ? { reviewCount: 'desc' }
      : { avgRating: 'desc' };

    const [total, items] = await Promise.all([
      fastify.prisma.shop.count({ where }),
      fastify.prisma.shop.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize
      })
    ]);

    return { total, page, pageSize, items };
  });

  fastify.get('/shops/:shopId', async (request) => {
    const shopId = Number(request.params.shopId);
    const shop = await fastify.prisma.shop.findUnique({
      where: { id: shopId }
    });
    if (!shop) {
      throw notFound('Shop not found');
    }
    return shop;
  });

  fastify.get('/shops/:shopId/products', async (request) => {
    const shopId = Number(request.params.shopId);
    const { sort = 'rating' } = request.query;
    const { page, pageSize } = parsePage(request.query);

    const shop = await fastify.prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) {
      throw notFound('Shop not found');
    }

    const orderBy = sort === 'hot'
      ? { ratingCount: 'desc' }
      : { bayesRating: 'desc' };

    const [total, items] = await Promise.all([
      fastify.prisma.product.count({ where: { shopId } }),
      fastify.prisma.product.findMany({
        where: { shopId },
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize
      })
    ]);

    return { total, page, pageSize, items };
  });
}

module.exports = shopRoutes;
