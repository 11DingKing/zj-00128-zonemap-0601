import { INVESTMENT_RANGES, SECTOR_CONFIG, CHAIN_FLOW } from '../data/enterprises.js';

export function getInvestmentRange(investment) {
  for (const range of INVESTMENT_RANGES) {
    if (investment >= range.min && investment < range.max) {
      return range.key;
    }
  }
  return '100+';
}

export function calculateStatistics(enterprises) {
  const totalEnterprises = enterprises.length;
  const operationalCount = enterprises.filter((e) => e.status === 'operational').length;
  const totalInvestment = enterprises.reduce((sum, e) => sum + e.investment, 0);
  const totalOutput = enterprises.reduce((sum, e) => sum + e.output, 0);

  const sectorStats = {};
  for (const sector of Object.keys(SECTOR_CONFIG)) {
    const sectorEnterprises = enterprises.filter((e) => e.sector === sector);
    sectorStats[sector] = {
      count: sectorEnterprises.length,
      investment: sectorEnterprises.reduce((sum, e) => sum + e.investment, 0),
      output: sectorEnterprises.reduce((sum, e) => sum + e.output, 0),
    };
  }

  return {
    totalEnterprises,
    operationalCount,
    totalInvestment,
    totalOutput,
    sectorStats,
  };
}

export function analyzeClusterAndGaps(sectorStats, totalCount) {
  const sectors = Object.entries(sectorStats).map(([key, stats]) => ({
    key,
    ...stats,
    percentage: totalCount > 0 ? (stats.count / totalCount) * 100 : 0,
  }));

  sectors.sort((a, b) => b.count - a.count);

  const clusterSectors = sectors.filter((s) => s.percentage >= 25);
  const gapSectors = sectors.filter((s) => s.percentage <= 10);

  return {
    clusterSectors,
    gapSectors,
    allSectors: sectors,
  };
}

export function getYearRange(enterprises) {
  const years = enterprises.map((e) => e.year);
  return {
    min: Math.min(...years),
    max: Math.max(...years),
  };
}

export function filterEnterprisesByYear(enterprises, maxYear) {
  return enterprises.filter((e) => e.year <= maxYear);
}

export function getRelationsForEnterprises(enterprises, relations) {
  const enterpriseIds = new Set(enterprises.map((e) => e.id));
  return relations.filter((r) => enterpriseIds.has(r.from) && enterpriseIds.has(r.to));
}

export function getRelatedEnterpriseIds(enterpriseId, relations) {
  const related = new Set();
  relations.forEach((r) => {
    if (r.from === enterpriseId) {
      related.add(r.to);
    }
    if (r.to === enterpriseId) {
      related.add(r.from);
    }
  });
  return related;
}

export function getUpstreamEnterpriseIds(enterpriseId, relations) {
  const upstream = new Set();
  relations.forEach((r) => {
    if (r.to === enterpriseId) {
      upstream.add(r.from);
    }
  });
  return upstream;
}

export function getDownstreamEnterpriseIds(enterpriseId, relations) {
  const downstream = new Set();
  relations.forEach((r) => {
    if (r.from === enterpriseId) {
      downstream.add(r.to);
    }
  });
  return downstream;
}

export function analyzeChainGapsForEnterprise(enterprise, visibleEnterprises, relations) {
  const sector = enterprise.sector;
  const flow = CHAIN_FLOW[sector];
  const relatedIds = getRelatedEnterpriseIds(enterprise.id, relations);

  const gaps = { upstream: [], downstream: [] };

  flow.upstream.forEach((upSector) => {
    const hasEnterprise = visibleEnterprises.some(
      (e) => e.sector === upSector && relatedIds.has(e.id),
    );
    if (!hasEnterprise) {
      gaps.upstream.push(upSector);
    }
  });

  flow.downstream.forEach((downSector) => {
    const hasEnterprise = visibleEnterprises.some(
      (e) => e.sector === downSector && relatedIds.has(e.id),
    );
    if (!hasEnterprise) {
      gaps.downstream.push(downSector);
    }
  });

  return gaps;
}
