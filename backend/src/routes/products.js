const { auth } = require('../middleware/auth');
const { badRequest, notFound, tooManyRequests } = require('../utils/errors');
const { calculateBayesRating } = require('../utils/bayes');
const { checkReviewRateLimit } = require('../plugins/rateLimit');

function parsePage(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(query.pageSize) || 10));
  return { page, pageSize };
}

function validateReviewInput({ ratingX2, content }) {
  if (!Number.isInteger(ratingX2) || ratingX2 < 2 || ratingX2 > 10) {
    throw badRequest('ratingX2 must be an integer between 2 and 10.');
  }
  const trimmed = (content || '').trim();
  if (trimmed.length < 10 || trimmed.length > 200) {
    throw badRequest('content length must be between 10 and 200 characters.');
  }
}

async function productRoutes(fastify) {
  fastify.get('/products/:productId', async (request) => {
    const productId = Number(request.params.productId);
    const product = await fastify.prisma.product.findUnique({
      where: { id: productId },
      include: { shop: true }
    });
    if (!product) {
      throw notFound('Product not found');
    }
    return product;
  });

  fastify.get('/products/:productId/reviews', async (request) => {
    const productId = Number(request.params.productId);
    const { sort = 'time' } = request.query;
    const { page, pageSize } = parsePage(request.query);

    const product = await fastify.prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw notFound('Product not found');
    }

    const orderBy = sort === 'hot'
      ? [{ likeCount: 'desc' }, { createdAt: 'desc' }]
      : [{ createdAt: 'desc' }];

    const [total, items] = await Promise.all([
      fastify.prisma.review.count({ where: { productId } }),
      fastify.prisma.review.findMany({
        where: { productId },
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              avatarUrl: true
            }
          }
        },
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize
      })
    ]);

    return { total, page, pageSize, items };
  });

  fastify.get('/products/:productId/my-review', { preHandler: auth }, async (request) => {
    const productId = Number(request.params.productId);
    const userId = request.user.userId;
    const review = await fastify.prisma.review.findUnique({
      where: { userId_productId: { userId, productId } }
    });
    return review || null;
  });

  fastify.post('/products/:productId/review', { preHandler: auth }, async (request) => {
    const productId = Number(request.params.productId);
    const userId = request.user.userId;
    const { ratingX2, content, wouldBuyAgain, sweetness, ice } = request.body || {};

    if (!checkReviewRateLimit(userId, productId)) {
      throw tooManyRequests('Too many requests. Please wait before submitting again.');
    }

    validateReviewInput({ ratingX2, content });

    const product = await fastify.prisma.product.findUnique({
      where: { id: productId },
      include: { shop: true }
    });
    if (!product) {
      throw notFound('Product not found');
    }

    const result = await fastify.prisma.$transaction(async (tx) => {
      const review = await tx.review.upsert({
        where: { userId_productId: { userId, productId } },
        update: {
          ratingX2,
          content: content.trim(),
          wouldBuyAgain: wouldBuyAgain ?? null,
          sweetness: sweetness ?? null,
          ice: ice ?? null
        },
        create: {
          userId,
          productId,
          ratingX2,
          content: content.trim(),
          wouldBuyAgain: wouldBuyAgain ?? null,
          sweetness: sweetness ?? null,
          ice: ice ?? null
        }
      });

      const aggregate = await tx.review.aggregate({
        where: { productId },
        _avg: { ratingX2: true },
        _count: { _all: true }
      });

      const ratingCount = aggregate._count._all;
      const avgRatingRaw = ratingCount ? (aggregate._avg.ratingX2 || 0) / 2 : 0;
      const bayesRating = calculateBayesRating({ v: ratingCount, R: avgRatingRaw });

      await tx.product.update({
        where: { id: productId },
        data: {
          ratingCount,
          avgRatingRaw,
          bayesRating
        }
      });

      const shopAggregate = await tx.review.aggregate({
        where: { product: { shopId: product.shopId } },
        _avg: { ratingX2: true },
        _count: { _all: true }
      });

      const shopReviewCount = shopAggregate._count._all;
      const shopAvgRating = shopReviewCount ? (shopAggregate._avg.ratingX2 || 0) / 2 : 0;

      await tx.shop.update({
        where: { id: product.shopId },
        data: {
          reviewCount: shopReviewCount,
          avgRating: shopAvgRating
        }
      });

      return review;
    });

    return result;
  });
}

module.exports = productRoutes;
