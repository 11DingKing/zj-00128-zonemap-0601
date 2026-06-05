const ENTERPRISES_DATA = [
  { id: 1, name: "丽水中芯晶圆科技有限公司", sector: "wafer", status: "operational", investment: 120, output: 200, lat: 28.4523, lng: 119.9285, address: "丽水经开区惠民街88号", year: 2018 },
  { id: 2, name: "浙江晶能半导体有限公司", sector: "wafer", status: "operational", investment: 85, output: 150, lat: 28.4567, lng: 119.9321, address: "丽水经开区成大街168号", year: 2019 },
  { id: 3, name: "丽水鑫科硅材料有限公司", sector: "wafer", status: "construction", investment: 68, output: 120, lat: 28.4498, lng: 119.9356, address: "丽水经开区桥亭路256号", year: 2023 },
  { id: 4, name: "浙江华晶电子材料有限公司", sector: "wafer", status: "operational", investment: 45, output: 80, lat: 28.4589, lng: 119.9234, address: "丽水经开区龙庆路325号", year: 2020 },
  { id: 5, name: "丽水立昂微电子有限公司", sector: "wafer", status: "construction", investment: 52, output: 95, lat: 28.4476, lng: 119.9402, address: "丽水经开区枫岭街99号", year: 2024 },
  { id: 6, name: "浙江瑞能硅片科技有限公司", sector: "wafer", status: "operational", investment: 38, output: 65, lat: 28.4545, lng: 119.9428, address: "丽水经开区江南路78号", year: 2020 },
  { id: 7, name: "丽水大硅半导体材料有限公司", sector: "wafer", status: "construction", investment: 92, output: 160, lat: 28.4601, lng: 119.9378, address: "丽水经开区通济街369号", year: 2024 },
  { id: 8, name: "浙江晶盛硅业有限公司", sector: "wafer", status: "operational", investment: 28, output: 48, lat: 28.4458, lng: 119.9267, address: "丽水经开区水阁工业园A区", year: 2021 },
  { id: 9, name: "丽水江丰电子材料有限公司", sector: "material", status: "operational", investment: 35, output: 60, lat: 28.4512, lng: 119.9456, address: "丽水经开区云景路128号", year: 2019 },
  { id: 10, name: "浙江奥来德光电材料有限公司", sector: "material", status: "operational", investment: 22, output: 38, lat: 28.4485, lng: 119.9312, address: "丽水经开区仙霞路66号", year: 2020 },
  { id: 11, name: "丽水鼎龙新材料有限公司", sector: "material", status: "construction", investment: 18, output: 32, lat: 28.4578, lng: 119.9478, address: "丽水经开区平昌路218号", year: 2025 },
  { id: 12, name: "浙江三超新材料有限公司", sector: "material", status: "operational", investment: 12, output: 22, lat: 28.4432, lng: 119.9389, address: "丽水经开区庆元街89号", year: 2021 },
  { id: 13, name: "丽水安集微电子有限公司", sector: "material", status: "construction", investment: 28, output: 48, lat: 28.4623, lng: 119.9301, address: "丽水经开区松阳路356号", year: 2024 },
  { id: 14, name: "浙江扬帆新材科技有限公司", sector: "material", status: "operational", investment: 8, output: 15, lat: 28.4501, lng: 119.9201, address: "丽水经开区遂昌路78号", year: 2022 },
  { id: 15, name: "丽水光华微电子材料有限公司", sector: "material", status: "operational", investment: 15, output: 26, lat: 28.4467, lng: 119.9489, address: "丽水经开区景宁街156号", year: 2020 },
  { id: 16, name: "浙江强力新材料有限公司", sector: "material", status: "construction", investment: 25, output: 45, lat: 28.4556, lng: 119.9178, address: "丽水经开区龙泉路267号", year: 2025 },
  { id: 17, name: "丽水福斯特电子材料有限公司", sector: "material", status: "operational", investment: 32, output: 55, lat: 28.4612, lng: 119.9445, address: "丽水经开区缙云路88号", year: 2019 },
  { id: 18, name: "浙江巨化特种材料有限公司", sector: "material", status: "construction", investment: 42, output: 72, lat: 28.4445, lng: 119.9234, address: "丽水经开区青田街321号", year: 2025 },
  { id: 19, name: "丽水紫光展锐科技有限公司", sector: "design", status: "operational", investment: 15, output: 45, lat: 28.4534, lng: 119.9501, address: "丽水经开区科创中心A座", year: 2020 },
  { id: 20, name: "浙江兆易创新半导体有限公司", sector: "design", status: "operational", investment: 8, output: 25, lat: 28.4492, lng: 119.9523, address: "丽水经开区数字经济产业园", year: 2021 },
  { id: 21, name: "丽水韦尔半导体有限公司", sector: "design", status: "construction", investment: 12, output: 35, lat: 28.4567, lng: 119.9545, address: "丽水经开区IC设计产业园", year: 2025 },
  { id: 22, name: "浙江汇顶科技有限公司", sector: "design", status: "operational", investment: 6, output: 18, lat: 28.4478, lng: 119.9467, address: "丽水经开区智慧产业园", year: 2022 },
  { id: 23, name: "丽水思瑞浦微电子有限公司", sector: "design", status: "operational", investment: 5, output: 15, lat: 28.4601, lng: 119.9512, address: "丽水经开区芯片设计大厦", year: 2022 },
  { id: 24, name: "浙江圣邦微电子有限公司", sector: "design", status: "construction", investment: 7, output: 20, lat: 28.4512, lng: 119.9567, address: "丽水经开区集成电路产业园", year: 2026 },
  { id: 25, name: "丽水芯朋微电子有限公司", sector: "design", status: "operational", investment: 4, output: 12, lat: 28.4456, lng: 119.9534, address: "丽水经开区科创园B区", year: 2023 },
  { id: 26, name: "浙江力芯微电子有限公司", sector: "design", status: "operational", investment: 9, output: 28, lat: 28.4589, lng: 119.9489, address: "丽水经开区数字产业园", year: 2021 },
  { id: 27, name: "丽水晶丰明源半导体有限公司", sector: "design", status: "construction", investment: 6, output: 18, lat: 28.4434, lng: 119.9556, address: "丽水经开区电子信息产业园", year: 2026 },
  { id: 28, name: "浙江明微电子有限公司", sector: "design", status: "operational", investment: 3, output: 10, lat: 28.4623, lng: 119.9534, address: "丽水经开区软件园", year: 2023 },
  { id: 29, name: "丽水中颖电子有限公司", sector: "design", status: "operational", investment: 5, output: 14, lat: 28.4501, lng: 119.9589, address: "丽水经开区物联网产业园", year: 2022 },
  { id: 30, name: "浙江欧比特宇航科技有限公司", sector: "design", status: "construction", investment: 8, output: 22, lat: 28.4478, lng: 119.9578, address: "丽水经开区人工智能产业园", year: 2026 },
  { id: 31, name: "丽水长电科技有限公司", sector: "packaging", status: "operational", investment: 58, output: 95, lat: 28.4423, lng: 119.9289, address: "丽水经开区通济街567号", year: 2018 },
  { id: 32, name: "浙江通富微电子有限公司", sector: "packaging", status: "construction", investment: 45, output: 78, lat: 28.4467, lng: 119.9256, address: "丽水经开区惠民街456号", year: 2025 },
  { id: 33, name: "丽水华天科技有限公司", sector: "packaging", status: "operational", investment: 38, output: 65, lat: 28.4401, lng: 119.9323, address: "丽水经开区成大街345号", year: 2019 },
  { id: 34, name: "浙江晶方半导体有限公司", sector: "packaging", status: "operational", investment: 25, output: 42, lat: 28.4512, lng: 119.9156, address: "丽水经开区桥亭路234号", year: 2021 },
  { id: 35, name: "丽水太极实业有限公司", sector: "packaging", status: "construction", investment: 32, output: 55, lat: 28.4389, lng: 119.9378, address: "丽水经开区龙庆路678号", year: 2024 },
  { id: 36, name: "浙江深科技有限公司", sector: "packaging", status: "operational", investment: 18, output: 32, lat: 28.4534, lng: 119.9123, address: "丽水经开区枫岭街123号", year: 2022 },
  { id: 37, name: "丽水沛顿科技有限公司", sector: "packaging", status: "construction", investment: 28, output: 48, lat: 28.4445, lng: 119.9189, address: "丽水经开区江南路456号", year: 2025 },
  { id: 38, name: "浙江先进半导体有限公司", sector: "packaging", status: "operational", investment: 22, output: 38, lat: 28.4567, lng: 119.9089, address: "丽水经开区水阁工业园B区", year: 2020 },
  { id: 39, name: "丽水中微公司半导体设备有限公司", sector: "equipment", status: "construction", investment: 35, output: 60, lat: 28.4378, lng: 119.9423, address: "丽水经开区通济街890号", year: 2024 },
  { id: 40, name: "浙江北方华创科技有限公司", sector: "equipment", status: "operational", investment: 28, output: 48, lat: 28.4356, lng: 119.9356, address: "丽水经开区惠民街789号", year: 2020 },
  { id: 41, name: "丽水盛美半导体设备有限公司", sector: "equipment", status: "construction", investment: 18, output: 32, lat: 28.4412, lng: 119.9456, address: "丽水经开区成大街678号", year: 2026 },
  { id: 42, name: "浙江至纯科技有限公司", sector: "equipment", status: "operational", investment: 12, output: 22, lat: 28.4334, lng: 119.9289, address: "丽水经开区桥亭路567号", year: 2021 },
  { id: 43, name: "丽水万业企业装备有限公司", sector: "equipment", status: "operational", investment: 8, output: 15, lat: 28.4398, lng: 119.9489, address: "丽水经开区龙庆路456号", year: 2022 },
  { id: 44, name: "浙江长川科技有限公司", sector: "equipment", status: "construction", investment: 15, output: 28, lat: 28.4367, lng: 119.9401, address: "丽水经开区枫岭街345号", year: 2026 }
];

const SUPPLY_CHAIN_RELATIONS = [
  { from: 9, to: 1, type: "supply" },
  { from: 9, to: 2, type: "supply" },
  { from: 9, to: 4, type: "supply" },
  { from: 10, to: 1, type: "supply" },
  { from: 10, to: 6, type: "supply" },
  { from: 17, to: 2, type: "supply" },
  { from: 17, to: 7, type: "supply" },
  { from: 17, to: 3, type: "supply" },
  { from: 15, to: 4, type: "supply" },
  { from: 15, to: 8, type: "supply" },
  { from: 12, to: 6, type: "supply" },
  { from: 14, to: 5, type: "supply" },

  { from: 40, to: 1, type: "supply" },
  { from: 40, to: 2, type: "supply" },
  { from: 42, to: 4, type: "supply" },
  { from: 42, to: 31, type: "supply" },
  { from: 43, to: 33, type: "supply" },
  { from: 43, to: 34, type: "supply" },
  { from: 39, to: 7, type: "supply" },
  { from: 39, to: 5, type: "supply" },

  { from: 1, to: 31, type: "supply" },
  { from: 1, to: 33, type: "supply" },
  { from: 2, to: 31, type: "supply" },
  { from: 2, to: 38, type: "supply" },
  { from: 4, to: 34, type: "supply" },
  { from: 4, to: 36, type: "supply" },
  { from: 6, to: 33, type: "supply" },
  { from: 6, to: 37, type: "supply" },
  { from: 8, to: 38, type: "supply" },
  { from: 8, to: 36, type: "supply" },

  { from: 19, to: 31, type: "supply" },
  { from: 19, to: 34, type: "supply" },
  { from: 20, to: 33, type: "supply" },
  { from: 20, to: 37, type: "supply" },
  { from: 26, to: 38, type: "supply" },
  { from: 26, to: 36, type: "supply" },
  { from: 22, to: 34, type: "supply" },
  { from: 23, to: 31, type: "supply" },
  { from: 29, to: 33, type: "supply" },
  { from: 25, to: 38, type: "supply" },
  { from: 28, to: 36, type: "supply" }
];

const CHAIN_FLOW = {
  wafer: { upstream: ["material", "equipment"], downstream: ["packaging"] },
  material: { upstream: [], downstream: ["wafer"] },
  equipment: { upstream: [], downstream: ["wafer", "packaging"] },
  design: { upstream: [], downstream: ["packaging"] },
  packaging: { upstream: ["wafer", "design", "equipment"], downstream: [] }
};

const SECTOR_CONFIG = {
  wafer: { name: "硅片制造", color: "#3b82f6", order: 1 },
  material: { name: "特种材料", color: "#10b981", order: 2 },
  design: { name: "芯片设计", color: "#8b5cf6", order: 3 },
  packaging: { name: "封装测试", color: "#f59e0b", order: 4 },
  equipment: { name: "智能装备", color: "#ef4444", order: 5 }
};

const STATUS_CONFIG = {
  operational: { name: "已投产", color: "#10b981" },
  construction: { name: "建设中", color: "#f59e0b" }
};

const INVESTMENT_RANGES = [
  { key: "0-10", min: 0, max: 10, label: "0-10亿" },
  { key: "10-30", min: 10, max: 30, label: "10-30亿" },
  { key: "30-50", min: 30, max: 50, label: "30-50亿" },
  { key: "50-100", min: 50, max: 100, label: "50-100亿" },
  { key: "100+", min: 100, max: Infinity, label: "100亿以上" }
];

function getInvestmentRange(investment) {
  for (const range of INVESTMENT_RANGES) {
    if (investment >= range.min && investment < range.max) {
      return range.key;
    }
  }
  return "100+";
}

function calculateStatistics(enterprises) {
  const totalEnterprises = enterprises.length;
  const operationalCount = enterprises.filter((e) => e.status === "operational").length;
  const totalInvestment = enterprises.reduce((sum, e) => sum + e.investment, 0);
  const totalOutput = enterprises.reduce((sum, e) => sum + e.output, 0);

  const sectorStats = {};
  for (const sector of Object.keys(SECTOR_CONFIG)) {
    const sectorEnterprises = enterprises.filter((e) => e.sector === sector);
    sectorStats[sector] = {
      count: sectorEnterprises.length,
      investment: sectorEnterprises.reduce((sum, e) => sum + e.investment, 0),
      output: sectorEnterprises.reduce((sum, e) => sum + e.output, 0)
    };
  }

  return {
    totalEnterprises,
    operationalCount,
    totalInvestment,
    totalOutput,
    sectorStats
  };
}

function analyzeClusterAndGaps(sectorStats, totalCount) {
  const sectors = Object.entries(sectorStats).map(([key, stats]) => ({
    key,
    ...stats,
    percentage: totalCount > 0 ? (stats.count / totalCount) * 100 : 0
  }));

  sectors.sort((a, b) => b.count - a.count);

  const clusterSectors = sectors.filter((s) => s.percentage >= 25);
  const gapSectors = sectors.filter((s) => s.percentage <= 10);

  return {
    clusterSectors,
    gapSectors,
    allSectors: sectors
  };
}

function getYearRange(enterprises) {
  const years = enterprises.map((e) => e.year);
  return {
    min: Math.min(...years),
    max: Math.max(...years)
  };
}

function filterEnterprisesByYear(enterprises, maxYear) {
  return enterprises.filter((e) => e.year <= maxYear);
}

function getRelationsForEnterprises(enterprises, relations) {
  const enterpriseIds = new Set(enterprises.map((e) => e.id));
  return relations.filter((r) => enterpriseIds.has(r.from) && enterpriseIds.has(r.to));
}

function getRelatedEnterpriseIds(enterpriseId, relations) {
  const related = new Set();
  relations.forEach((r) => {
    if (r.from === enterpriseId) related.add(r.to);
    if (r.to === enterpriseId) related.add(r.from);
  });
  return related;
}

function getUpstreamEnterpriseIds(enterpriseId, relations) {
  const upstream = new Set();
  relations.forEach((r) => {
    if (r.to === enterpriseId) upstream.add(r.from);
  });
  return upstream;
}

function getDownstreamEnterpriseIds(enterpriseId, relations) {
  const downstream = new Set();
  relations.forEach((r) => {
    if (r.from === enterpriseId) downstream.add(r.to);
  });
  return downstream;
}

function analyzeChainGapsForEnterprise(enterprise, visibleEnterprises, relations) {
  const sector = enterprise.sector;
  const flow = CHAIN_FLOW[sector];
  const relatedIds = getRelatedEnterpriseIds(enterprise.id, relations);

  const gaps = { upstream: [], downstream: [] };

  flow.upstream.forEach((upSector) => {
    const hasEnterprise = visibleEnterprises.some(
      (e) => e.sector === upSector && relatedIds.has(e.id)
    );
    if (!hasEnterprise) {
      gaps.upstream.push(upSector);
    }
  });

  flow.downstream.forEach((downSector) => {
    const hasEnterprise = visibleEnterprises.some(
      (e) => e.sector === downSector && relatedIds.has(e.id)
    );
    if (!hasEnterprise) {
      gaps.downstream.push(downSector);
    }
  });

  return gaps;
}
