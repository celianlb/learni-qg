import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ────────────────────────────────────────────────────────────
  // Document Types (avec durées de validité)
  // ────────────────────────────────────────────────────────────
  const docTypes = await Promise.all([
    prisma.documentType.upsert({
      where: { code: 'CNI' },
      update: {},
      create: {
        code: 'CNI',
        displayName: 'Carte Nationale d\'Identité',
        required: true,
        validityDays: 3650, // 10 ans
      },
    }),
    prisma.documentType.upsert({
      where: { code: 'B3' },
      update: {},
      create: {
        code: 'B3',
        displayName: 'Extrait de casier judiciaire (B3)',
        required: true,
        validityDays: 90, // 3 mois
      },
    }),
    prisma.documentType.upsert({
      where: { code: 'INSEE' },
      update: {},
      create: {
        code: 'INSEE',
        displayName: 'Extrait INSEE',
        required: true,
        validityDays: null, // illimité
      },
    }),
    prisma.documentType.upsert({
      where: { code: 'VIGILANCE' },
      update: {},
      create: {
        code: 'VIGILANCE',
        displayName: 'Attestation de vigilance URSSAF',
        required: true,
        validityDays: 180, // 6 mois
      },
    }),
    prisma.documentType.upsert({
      where: { code: 'RIB' },
      update: {},
      create: {
        code: 'RIB',
        displayName: 'RIB',
        required: true,
        validityDays: null,
      },
    }),
    prisma.documentType.upsert({
      where: { code: 'CV' },
      update: {},
      create: {
        code: 'CV',
        displayName: 'CV',
        required: true,
        validityDays: null,
      },
    }),
    prisma.documentType.upsert({
      where: { code: 'DIPLOME' },
      update: {},
      create: {
        code: 'DIPLOME',
        displayName: 'Diplômes et certifications',
        required: false,
        validityDays: null,
      },
    }),
    prisma.documentType.upsert({
      where: { code: 'RCPRO' },
      update: {},
      create: {
        code: 'RCPRO',
        displayName: 'Assurance RC Professionnelle',
        required: true,
        validityDays: 365, // 1 an
      },
    }),
    prisma.documentType.upsert({
      where: { code: 'NDA' },
      update: {},
      create: {
        code: 'NDA',
        displayName: 'Numéro de déclaration d\'activité',
        required: false,
        validityDays: null,
      },
    }),
  ]);

  console.log(`✅ Created ${docTypes.length} document types`);

  // ────────────────────────────────────────────────────────────
  // Skills
  // ────────────────────────────────────────────────────────────
  const skills = await Promise.all([
    prisma.skill.upsert({
      where: { slug: 'javascript' },
      update: {},
      create: { name: 'JavaScript', slug: 'javascript' },
    }),
    prisma.skill.upsert({
      where: { slug: 'typescript' },
      update: {},
      create: { name: 'TypeScript', slug: 'typescript' },
    }),
    prisma.skill.upsert({
      where: { slug: 'react' },
      update: {},
      create: { name: 'React', slug: 'react' },
    }),
    prisma.skill.upsert({
      where: { slug: 'nodejs' },
      update: {},
      create: { name: 'Node.js', slug: 'nodejs' },
    }),
    prisma.skill.upsert({
      where: { slug: 'python' },
      update: {},
      create: { name: 'Python', slug: 'python' },
    }),
    prisma.skill.upsert({
      where: { slug: 'agile' },
      update: {},
      create: { name: 'Méthodes Agiles', slug: 'agile' },
    }),
    prisma.skill.upsert({
      where: { slug: 'scrum' },
      update: {},
      create: { name: 'Scrum', slug: 'scrum' },
    }),
    prisma.skill.upsert({
      where: { slug: 'devops' },
      update: {},
      create: { name: 'DevOps', slug: 'devops' },
    }),
    prisma.skill.upsert({
      where: { slug: 'cloud' },
      update: {},
      create: { name: 'Cloud Computing', slug: 'cloud' },
    }),
    prisma.skill.upsert({
      where: { slug: 'cybersecurity' },
      update: {},
      create: { name: 'Cybersécurité', slug: 'cybersecurity' },
    }),
  ]);

  console.log(`✅ Created ${skills.length} skills`);

  // ────────────────────────────────────────────────────────────
  // Users & Trainers
  // ────────────────────────────────────────────────────────────
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@skool.fr' },
    update: {},
    create: {
      id: 'user_admin_seed',
      email: 'admin@skool.fr',
      role: 'ADMIN',
    },
  });

  const trainer1User = await prisma.user.upsert({
    where: { email: 'marie.dupont@example.fr' },
    update: {},
    create: {
      id: 'user_trainer1_seed',
      email: 'marie.dupont@example.fr',
      role: 'TRAINER',
      trainer: {
        create: {
          firstName: 'Marie',
          lastName: 'Dupont',
          phone: '+33612345678',
          address: '42 rue de la Formation, 75001 Paris',
          biography:
            'Formatrice expérimentée en développement web moderne avec 10 ans d\'expérience.',
          headline: 'Expert React & TypeScript',
          availability: JSON.stringify({ days: ['MON', 'TUE', 'WED', 'THU', 'FRI'] }),
          languages: JSON.stringify(['FR', 'EN']),
          rating: 4.8,
          isVerified: true,
          trainerSkills: {
            create: [
              { skillId: skills[0].id, level: 'EXPERT' }, // JavaScript
              { skillId: skills[1].id, level: 'EXPERT' }, // TypeScript
              { skillId: skills[2].id, level: 'EXPERT' }, // React
            ],
          },
        },
      },
    },
    include: { trainer: true },
  });

  const trainer2User = await prisma.user.upsert({
    where: { email: 'jean.martin@example.fr' },
    update: {},
    create: {
      id: 'user_trainer2_seed',
      email: 'jean.martin@example.fr',
      role: 'TRAINER',
      trainer: {
        create: {
          firstName: 'Jean',
          lastName: 'Martin',
          phone: '+33698765432',
          address: '15 avenue de l\'Innovation, 69002 Lyon',
          biography:
            'Consultant DevOps et formateur certifié, spécialisé dans l\'automatisation et le cloud.',
          headline: 'DevOps & Cloud Architect',
          availability: JSON.stringify({ days: ['MON', 'WED', 'THU', 'FRI'] }),
          languages: JSON.stringify(['FR', 'EN', 'DE']),
          rating: 4.5,
          isVerified: true,
          trainerSkills: {
            create: [
              { skillId: skills[3].id, level: 'ADVANCED' }, // Node.js
              { skillId: skills[7].id, level: 'EXPERT' }, // DevOps
              { skillId: skills[8].id, level: 'EXPERT' }, // Cloud
            ],
          },
        },
      },
    },
    include: { trainer: true },
  });

  console.log('✅ Created admin and 2 trainers');

  // ────────────────────────────────────────────────────────────
  // Missions
  // ────────────────────────────────────────────────────────────
  const mission1 = await prisma.mission.create({
    data: {
      title: 'Formation React avancé pour développeurs',
      description:
        'Formation de 3 jours sur les concepts avancés de React : hooks personnalisés, performance, state management moderne, Server Components.',
      client: 'TechCorp SAS',
      locationType: 'HYBRID',
      address: '12 rue du Commerce, 75015 Paris',
      rate: 650,
      rateType: 'DAILY',
      currency: 'EUR',
      startDate: new Date('2025-11-15'),
      endDate: new Date('2025-11-17'),
      sessionsCount: 3,
      status: 'PUBLISHED',
      createdBy: adminUser.id,
      skills: {
        create: [
          { skillId: skills[0].id }, // JavaScript
          { skillId: skills[1].id }, // TypeScript
          { skillId: skills[2].id }, // React
        ],
      },
      sessions: {
        create: [
          {
            date: new Date('2025-11-15'),
            startTime: '09:00',
            endTime: '17:00',
            room: 'Salle A',
            status: 'SCHEDULED',
          },
          {
            date: new Date('2025-11-16'),
            startTime: '09:00',
            endTime: '17:00',
            room: 'Salle A',
            status: 'SCHEDULED',
          },
          {
            date: new Date('2025-11-17'),
            startTime: '09:00',
            endTime: '17:00',
            room: 'Salle A',
            status: 'SCHEDULED',
          },
        ],
      },
    },
  });

  const mission2 = await prisma.mission.create({
    data: {
      title: 'Initiation DevOps et CI/CD',
      description:
        'Formation complète sur les pratiques DevOps, pipelines CI/CD avec GitLab/GitHub Actions, Docker, et déploiement cloud.',
      client: 'InnovateLab',
      locationType: 'REMOTE',
      rate: 600,
      rateType: 'DAILY',
      currency: 'EUR',
      startDate: new Date('2025-11-20'),
      endDate: new Date('2025-11-22'),
      sessionsCount: 3,
      status: 'PUBLISHED',
      createdBy: adminUser.id,
      skills: {
        create: [
          { skillId: skills[7].id }, // DevOps
          { skillId: skills[8].id }, // Cloud
        ],
      },
      sessions: {
        create: [
          {
            date: new Date('2025-11-20'),
            startTime: '10:00',
            endTime: '18:00',
            url: 'https://meet.google.com/abc-defg-hij',
            status: 'SCHEDULED',
          },
          {
            date: new Date('2025-11-21'),
            startTime: '10:00',
            endTime: '18:00',
            url: 'https://meet.google.com/abc-defg-hij',
            status: 'SCHEDULED',
          },
          {
            date: new Date('2025-11-22'),
            startTime: '10:00',
            endTime: '18:00',
            url: 'https://meet.google.com/abc-defg-hij',
            status: 'SCHEDULED',
          },
        ],
      },
    },
  });

  const mission3 = await prisma.mission.create({
    data: {
      title: 'Sécurité des applications web',
      description:
        'Sensibilisation et formation aux bonnes pratiques de sécurité : OWASP Top 10, authentification, gestion des secrets, audits.',
      client: 'SecureIT Conseil',
      locationType: 'ONSITE',
      address: '8 boulevard de la Sécurité, 33000 Bordeaux',
      rate: 700,
      rateType: 'DAILY',
      currency: 'EUR',
      startDate: new Date('2025-12-05'),
      endDate: new Date('2025-12-06'),
      sessionsCount: 2,
      status: 'DRAFT',
      createdBy: adminUser.id,
      skills: {
        create: [{ skillId: skills[9].id }], // Cybersecurity
      },
    },
  });

  console.log('✅ Created 3 missions');

  // ────────────────────────────────────────────────────────────
  // Applications (candidatures)
  // ────────────────────────────────────────────────────────────
  if (trainer1User.trainer && trainer2User.trainer) {
    await prisma.application.create({
      data: {
        missionId: mission1.id,
        trainerId: trainer1User.trainer.id,
        coverNote:
          'Je suis très intéressée par cette mission React avancé. Mon expertise couvre tous les sujets mentionnés.',
        expectedRate: 650,
        status: 'PENDING',
      },
    });

    await prisma.application.create({
      data: {
        missionId: mission2.id,
        trainerId: trainer2User.trainer.id,
        coverNote:
          'Expert DevOps avec 8 ans d\'expérience, je serais ravi d\'animer cette formation.',
        expectedRate: 600,
        status: 'SHORTLISTED',
      },
    });

    console.log('✅ Created 2 applications');
  }

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
