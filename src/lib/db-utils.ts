import { prisma } from './prisma';

export async function getOrCreateDemoOrg() {
  const org = await prisma.organization.upsert({
    where: { gstin: '27AAAAA0000A1Z5' }, // Mock GSTIN
    update: {},
    create: {
      id: 'demo-org-id',
      name: 'Demo Startup Pvt Ltd',
      gstin: '27AAAAA0000A1Z5',
      address: '123, Fintech Valley, Mumbai, India',
    },
  });
  return org;
}
