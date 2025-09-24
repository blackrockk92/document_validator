import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const documentTypes = [
    'Számla',
    'Szerződés',
    'Jelentés',
    'Prezentáció',
    'Tanúsítvány',
    'Kérvény',
    'Jegyzőkönyv',
    'Előterjesztés'
  ]

  for (const type of documentTypes) {
    await prisma.documentType.upsert({
      where: { name: type },
      update: {},
      create: { name: type }
    })
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })