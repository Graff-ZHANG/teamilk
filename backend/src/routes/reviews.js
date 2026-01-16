const { auth } = require('../middleware/auth');
const { badRequest, notFound } = require('../utils/errors');

async function reviewRoutes(fastify) {
  fastify.post('/reviews/:reviewId/like', { preHandler: auth }, async (request) => {
    const reviewId = Number(request.params.reviewId);
    const userId = request.user.userId;

    const review = await fastify.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) {
      throw notFound('Review not found');
    }

    const existing = await fastify.prisma.reviewLike.findUnique({
      where: { userId_reviewId: { userId, reviewId } }
    });
    if (existing) {
      throw badRequest('Already liked.');
    }

    await fastify.prisma.$transaction([
      fastify.prisma.reviewLike.create({
        data: { userId, reviewId }
      }),
      fastify.prisma.review.update({
        where: { id: reviewId },
        data: { likeCount: { increment: 1 } }
      })
    ]);

    return { success: true };
  });

  fastify.delete('/reviews/:reviewId/like', { preHandler: auth }, async (request) => {
    const reviewId = Number(request.params.reviewId);
    const userId = request.user.userId;

    const existing = await fastify.prisma.reviewLike.findUnique({
      where: { userId_reviewId: { userId, reviewId } }
    });
    if (!existing) {
      throw badRequest('Not liked yet.');
    }

    await fastify.prisma.$transaction([
      fastify.prisma.reviewLike.delete({
        where: { id: existing.id }
      }),
      fastify.prisma.review.update({
        where: { id: reviewId },
        data: { likeCount: { decrement: 1 } }
      })
    ]);

    return { success: true };
  });
}

module.exports = reviewRoutes;
