import { prisma } from './index';

export type ContractInput = {
  accountId: string;
  priceBookId: string;
  startDate: Date;
  endDate?: Date;
  minimumVolumeUnits?: number;
};

export async function createContract(input: ContractInput) {
  return prisma.contract.create({
    data: input,
    include: { account: true, priceBook: true },
  });
}

type ContractWithPriceBookEntries = {
  accountId: string;
  startDate: Date;
  endDate: Date | null;
  minimumVolumeUnits: number | null;
  priceBook: { entries: { productId: string }[] };
};

export async function withCompliance<T extends ContractWithPriceBookEntries>(contract: T) {
  const productIds = contract.priceBook.entries.map((entry) => entry.productId);

  const lines = productIds.length
    ? await prisma.orderLine.findMany({
        where: {
          productId: { in: productIds },
          order: {
            accountId: contract.accountId,
            orderDate: {
              gte: contract.startDate,
              ...(contract.endDate ? { lte: contract.endDate } : {}),
            },
          },
        },
      })
    : [];

  const actualVolumeUnits = lines.reduce((sum, line) => sum + line.quantity, 0);
  const isCompliant =
    contract.minimumVolumeUnits == null ? null : actualVolumeUnits >= contract.minimumVolumeUnits;

  return { ...contract, actualVolumeUnits, isCompliant };
}

export async function listContracts() {
  const contracts = await prisma.contract.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      account: true,
      priceBook: { include: { entries: true } },
    },
  });

  return Promise.all(contracts.map(withCompliance));
}

export async function getContract(id: string) {
  const contract = await prisma.contract.findUnique({
    where: { id },
    include: {
      account: true,
      priceBook: { include: { entries: true } },
    },
  });

  return contract ? withCompliance(contract) : null;
}
