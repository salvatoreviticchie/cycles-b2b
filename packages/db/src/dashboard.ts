import { listContracts } from './contracts';
import { prisma } from './index';
import { computeReplenishmentSuggestions } from './replenishment';
import { computeAccountStock } from './stock';

const productInclude = {
  bike: true,
  wheelset: true,
  groupset: true,
} as const;

export async function getDashboardData() {
  const [contracts, accounts] = await Promise.all([
    listContracts(),
    prisma.account.findMany({
      orderBy: { name: 'asc' },
      include: {
        orders: {
          include: {
            lines: {
              include: {
                product: { include: productInclude },
                shipments: { include: { assets: true } },
              },
            },
          },
        },
        replenishmentRules: { include: { product: { include: productInclude } } },
      },
    }),
  ]);

  const compliantCount = contracts.filter((contract) => contract.isCompliant === true).length;
  const breachedCount = contracts.filter((contract) => contract.isCompliant === false).length;
  const noCommitmentCount = contracts.filter((contract) => contract.isCompliant === null).length;
  const breachedContracts = contracts.filter((contract) => contract.isCompliant === false);

  const replenishmentAlerts = accounts
    .flatMap((account) => {
      const stockPosition = computeAccountStock(account.orders);
      const suggestions = computeReplenishmentSuggestions(account.replenishmentRules, stockPosition);
      return suggestions.map((suggestion) => ({
        account: { id: account.id, name: account.name },
        ...suggestion,
      }));
    })
    .sort((a, b) => b.suggestedQuantity - a.suggestedQuantity);

  return {
    totalContracts: contracts.length,
    compliantCount,
    breachedCount,
    noCommitmentCount,
    breachedContracts,
    replenishmentAlerts,
  };
}
