import { prisma } from './index';

export type CustomerInput = {
  name: string;
  email?: string;
  phone?: string;
  notes?: string;
  primaryContactId?: string;
};

const customerInclude = {
  primaryContact: { include: { account: true } },
} as const;

export async function listCustomers() {
  return prisma.customer.findMany({
    orderBy: { createdAt: 'desc' },
    include: customerInclude,
  });
}

export async function createCustomer(input: CustomerInput) {
  return prisma.customer.create({ data: input });
}

export async function getCustomer(id: string) {
  return prisma.customer.findUnique({
    where: { id },
    include: {
      ...customerInclude,
      retailSales: {
        orderBy: { createdAt: 'desc' },
        include: { account: true, bikeAsset: { include: { bike: true } } },
      },
    },
  });
}
