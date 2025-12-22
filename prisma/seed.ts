
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main(){
  // Create default grading weights
  const gradingWeights = {
    harian: 0.20,
    tugas: 0.20,
    uts: 0.30,
    uas: 0.30,
  };

  await prisma.setting.upsert({
    where: { key: 'gradingWeights_default' },
    update: { value: gradingWeights },
    create: {
      key: 'gradingWeights_default',
      value: gradingWeights
    }
  })
  console.log('✓ Default grading weights set')

  // Create sample subjects
  const subjects = [
    { code: 'MATH', name: 'Matematika' },
    { code: 'ENG', name: 'Bahasa Inggris' },
    { code: 'IPA', name: 'Ilmu Pengetahuan Alam' },
    { code: 'IPS', name: 'Ilmu Pengetahuan Sosial' },
    { code: 'PKN', name: 'Pendidikan Kewarganegaraan' },
    { code: 'ORA', name: 'Olahraga' },
    { code: 'SENIRUPA', name: 'Seni Rupa' },
    { code: 'MUSIK', name: 'Seni Musik' },
  ];

  for (const subject of subjects) {
    await prisma.subject.upsert({
      where: { code: subject.code },
      update: { name: subject.name },
      create: subject,
    });
  }
  console.log('✓ Sample subjects created')

  // Create sample extracurriculars
  const extracurriculars = [
    { name: 'Pramuka' },
    { name: 'Basket' },
    { name: 'Badminton' },
    { name: 'Tari Tradisional' },
    { name: 'Paduan Suara' },
    { name: 'Debat' },
  ];

  for (const extra of extracurriculars) {
    await prisma.extracurricular.upsert({
      where: { name: extra.name },
      update: {},
      create: extra,
    });
  }
  console.log('✓ Sample extracurriculars created')
  console.log('\n✓ Seed completed successfully!')
}

main().catch(e=>{ console.error(e); process.exit(1) }).finally(async()=>{ await prisma.$disconnect() })
