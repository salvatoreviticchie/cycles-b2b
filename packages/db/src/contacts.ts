import { prisma } from './index';

export type ContactInput = {
  accountId: string;
  name: string;
  email?: string;
  role?: string;
};

export async function listContacts() {
  return prisma.contact.findMany({
    orderBy: { createdAt: 'desc' },
    include: { account: true },
  });
}

export async function createContact(input: ContactInput) {
  return prisma.contact.create({ data: input });
}

export async function getContact(id: string) {
  return prisma.contact.findUnique({ where: { id }, include: { account: true } });
}
