const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  await prisma.reviewLike.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();
  await prisma.shop.deleteMany();
  await prisma.user.deleteMany();

  const shops = await prisma.shop.createMany({
    data: [
      { name: '茶百道' },
      { name: '喜茶' },
      { name: '奈雪的茶' }
    ]
  });

  const shopList = await prisma.shop.findMany();

  await prisma.product.createMany({
    data: [
      {
        shopId: shopList[0].id,
        name: '杨枝甘露',
        imageUrl: 'https://dummyimage.com/300x200/eee/333&text=yangzhi',
        description: '芒果与西柚的清爽搭配，口感顺滑。'
      },
      {
        shopId: shopList[0].id,
        name: '乌龙奶茶',
        imageUrl: 'https://dummyimage.com/300x200/eee/333&text=wulong',
        description: '浓郁乌龙茶香，回甘明显。'
      },
      {
        shopId: shopList[1].id,
        name: '多肉葡萄',
        imageUrl: 'https://dummyimage.com/300x200/eee/333&text=grape',
        description: '葡萄果肉丰富，酸甜平衡。'
      },
      {
        shopId: shopList[2].id,
        name: '霸气芝士草莓',
        imageUrl: 'https://dummyimage.com/300x200/eee/333&text=strawberry',
        description: '芝士奶盖与草莓果香融合。'
      }
    ]
  });

  console.log('Seed data inserted.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
