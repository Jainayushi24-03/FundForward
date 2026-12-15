import { prisma } from "../src/lib/prisma";

const categories = [
  "Medical", "Education", "Disaster Relief", "Animal Welfare",
  "Environment", "Community", "Sports", "Other",
];

async function seed() {
  const result = await prisma.category.createMany({
    data: categories.map(name => ({ name, slug: name.toLowerCase().replaceAll(" ", "-") })),
    skipDuplicates: true,
  });
  console.log(`Added ${result.count} categories.`);
}

seed().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
