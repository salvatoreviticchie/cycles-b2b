import type { AccountOwnership, AccountStatus, AccountType } from './generated/prisma/client';
import { withCompliance } from './contracts';
import { prisma } from './index';
import { computeReplenishmentSuggestions } from './replenishment';
import { computeAccountStock } from './stock';

export type AccountInput = {
  name: string;
  type: AccountType;
  ownership: AccountOwnership;
  country: string;
  city?: string;
  status: AccountStatus;
};

export async function listAccounts() {
  return prisma.account.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function createAccount(input: AccountInput) {
  return prisma.account.create({ data: input });
}

export async function getAccount(id: string) {
  const account = await prisma.account.findUnique({
    where: { id },
    include: {
      contacts: { orderBy: { createdAt: 'desc' } },
      contracts: {
        orderBy: { createdAt: 'desc' },
        include: { priceBook: { include: { entries: true } } },
      },
      orders: {
        orderBy: { createdAt: 'desc' },
        include: {
          lines: {
            include: {
              product: { include: { bike: true, wheelset: true, groupset: true } },
              shipments: { include: { assets: true } },
            },
          },
        },
      },
      replenishmentRules: {
        orderBy: { createdAt: 'desc' },
        include: { product: { include: { bike: true, wheelset: true, groupset: true } } },
      },
      assortments: {
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        include: { assortment: true },
      },
      storeVisits: { orderBy: { visitedAt: 'desc' } },
    },
  });

  if (!account) return null;

  const contracts = await Promise.all(account.contracts.map(withCompliance));
  const stockPosition = computeAccountStock(account.orders);
  const replenishmentSuggestions = computeReplenishmentSuggestions(
    account.replenishmentRules,
    stockPosition,
  );
  const activeAssortment =
    account.assortments.find((link) => link.status === 'ACTIVE')?.assortment ?? null;
  return { ...account, contracts, stockPosition, replenishmentSuggestions, activeAssortment };
}
