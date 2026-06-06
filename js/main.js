let enterpriseMap = null;
let filterManager = null;
let allEnterprises = [];
let filteredEnterprises = [];
let selectedChainSector = null;
let drawEnabled = false;
let currentSelectionBounds = null;
let _detailRequestId = 0;

let currentView = "current";
let timelinePlaying = false;
let timelineInterval = null;
let yearRange = { min: 2018, max: 2026 };
let currentTimelineYear = 2026;
let previousFilteredYear = null;

document.addEventListener("DOMContentLoaded", function () {
  init();
});

function init() {
  allEnterprises = ENTERPRISES_DATA;
  filteredEnterprises = [...allEnterprises];
  yearRange = getYearRange(allEnterprises);

  enterpriseMap = new EnterpriseMap("map").init();
  filterManager = new FilterManager().init();

  enterpriseMap.onMarkerClick = (enterprise) => {
    showDetailPanel(enterprise);
  };

  enterpriseMap.onSelectionComplete = (selectedEnterprises, bounds) => {
    currentSelectionBounds = bounds;
    showSelectionSummary(selectedEnterprises);
  };

  filterManager.onFilterChange = () => {
    applyFilters();
  };

  initTimeline();
  renderChainBar();
  updateStatistics(allEnterprises);
  enterpriseMap.renderMarkers(allEnterprises);
  renderRelationsForEnterprises(allEnterprises);
  bindUIEvents();

  window.showEnterpriseDetail = (id) => {
    const enterprise = allEnterprises.find((e) => e.id === id);
    if (enterprise) {
      showDetailPanel(enterprise);
      enterpriseMap.showEnterpriseDetail(enterprise);
    }
  };

  window.jumpToEnterprise = (id) => {
    window.showEnterpriseDetail(id);
  };
}

function initTimeline() {
  const slider = document.getElementById("timeline-slider");
  slider.min = yearRange.min;
  slider.max = yearRange.max;
  slider.value = yearRange.max;
  currentTimelineYear = yearRange.max;

  const ticksContainer = document.getElementById("timeline-ticks");
  let ticksHtml = "";
  for (let y = yearRange.min; y <= yearRange.max; y++) {
    ticksHtml += `<span>${y}</span>`;
  }
  ticksContainer.innerHTML = ticksHtml;

  document.getElementById("timeline-current-year").textContent =
    currentTimelineYear;
  updateTimelineStats(currentTimelineYear);
}

function bindUIEvents() {
  document.getElementById("zoom-in").addEventListener("click", () => {
    enterpriseMap.zoomIn();
  });

  document.getElementById("zoom-out").addEventListener("click", () => {
    enterpriseMap.zoomOut();
  });

  document.getElementById("fit-bounds").addEventListener("click", () => {
    enterpriseMap.fitAllMarkers();
  });

  document.querySelectorAll(".chain-item").forEach((item) => {
    item.addEventListener("click", () => {
      const sector = item.dataset.sector;
      handleChainClick(sector);
    });
  });

  document
    .getElementById("clear-chain-select")
    .addEventListener("click", () => {
      clearChainSelection();
    });

  document.getElementById("close-detail").addEventListener("click", () => {
    hideDetailPanel();
    enterpriseMap.clearEnterpriseHighlight();
  });

  document.getElementById("close-selection").addEventListener("click", () => {
    hideSelectionSummary();
  });

  document.getElementById("enable-draw").addEventListener("click", () => {
    enableDrawMode();
  });

  document.getElementById("disable-draw").addEventListener("click", () => {
    disableDrawMode();
  });

  document.querySelectorAll(".view-toggle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.view);
    });
  });

  document.getElementById("show-relations").addEventListener("change", (e) => {
    enterpriseMap.setShowRelations(e.target.checked);
    if (e.target.checked) {
      renderRelationsForEnterprises(filteredEnterprises);
    }
  });

  document.getElementById("timeline-slider").addEventListener("input", (e) => {
    if (timelinePlaying) {
      pauseTimeline();
    }
    setTimelineYear(parseInt(e.target.value));
  });

  document.getElementById("play-timeline").addEventListener("click", () => {
    playTimeline();
  });

  document.getElementById("pause-timeline").addEventListener("click", () => {
    pauseTimeline();
  });

  document.getElementById("reset-timeline").addEventListener("click", () => {
    resetTimeline();
  });

  document.getElementById("timeline-speed").addEventListener("change", () => {
    if (timelinePlaying) {
      pauseTimeline();
      playTimeline();
    }
  });

  document.querySelectorAll(".size-map-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const metric = btn.dataset.map;
      document.querySelectorAll(".size-map-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.map === metric);
      });
      enterpriseMap.setSizeMetric(metric);
    });
  });
}

function switchView(view) {
  currentView = view;

  document.querySelectorAll(".view-toggle-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });

  const timelineBar = document.getElementById("timeline-bar");
  const showRelationsCheckbox = document.getElementById("show-relations");

  if (view === "current") {
    timelineBar.style.display = "none";
    showRelationsCheckbox.checked = true;
    showRelationsCheckbox.parentElement.style.display = "flex";
    enterpriseMap.setShowRelations(true);
    filterManager.setMaxYear(null);
    enterpriseMap.clearEnterpriseHighlight();
    applyFilters(true);
  } else if (view === "timeline") {
    timelineBar.style.display = "flex";
    showRelationsCheckbox.checked = false;
    showRelationsCheckbox.parentElement.style.display = "flex";
    enterpriseMap.setShowRelations(false);
    enterpriseMap.clearEnterpriseHighlight();
    setTimelineYear(currentTimelineYear);
  } else if (view === "network") {
    timelineBar.style.display = "none";
    showRelationsCheckbox.checked = true;
    showRelationsCheckbox.parentElement.style.display = "none";
    enterpriseMap.setShowRelations(true);
    filterManager.setMaxYear(null);
    applyFilters(true);
  } else if (view === "combined") {
    timelineBar.style.display = "flex";
    showRelationsCheckbox.checked = true;
    showRelationsCheckbox.parentElement.style.display = "flex";
    enterpriseMap.setShowRelations(true);
    enterpriseMap.clearEnterpriseHighlight();
    setTimelineYear(currentTimelineYear);
  }
}

function playTimeline() {
  timelinePlaying = true;
  document.getElementById("play-timeline").style.display = "none";
  document.getElementById("pause-timeline").style.display = "flex";

  if (currentTimelineYear >= yearRange.max) {
    setTimelineYear(yearRange.min - 1);
  }

  const speed = parseInt(document.getElementById("timeline-speed").value);
  timelineInterval = setInterval(() => {
    if (currentTimelineYear < yearRange.max) {
      setTimelineYear(currentTimelineYear + 1);
    } else {
      pauseTimeline();
    }
  }, speed);
}

function pauseTimeline() {
  timelinePlaying = false;
  document.getElementById("play-timeline").style.display = "flex";
  document.getElementById("pause-timeline").style.display = "none";
  if (timelineInterval) {
    clearInterval(timelineInterval);
    timelineInterval = null;
  }
}

function resetTimeline() {
  pauseTimeline();
  setTimelineYear(yearRange.min);
}

function setTimelineYear(year) {
  currentTimelineYear = Math.max(yearRange.min, Math.min(yearRange.max, year));
  document.getElementById("timeline-slider").value = currentTimelineYear;
  document.getElementById("timeline-current-year").textContent =
    currentTimelineYear;

  const subEl = document.getElementById("timeline-year-sub");
  if (currentTimelineYear >= yearRange.max) {
    subEl.textContent = "截至当前";
  } else {
    subEl.textContent = "累计至" + currentTimelineYear + "年";
  }

  updateTimelineStats(currentTimelineYear);

  const previousYear = filterManager.getMaxYear();
  filterManager.setMaxYear(currentTimelineYear, false);

  filteredEnterprises = filterManager.filter(allEnterprises);
  updateStatistics(filteredEnterprises);
  updateChainBar(filteredEnterprises);

  const yearEnterprises = filterEnterprisesByYear(
    allEnterprises,
    currentTimelineYear,
  );
  const prevYearEnterprises = previousYear
    ? filterEnterprisesByYear(allEnterprises, previousYear)
    : null;

  let shouldAnimate = false;
  let newIds = new Set();

  if (prevYearEnterprises) {
    yearEnterprises.forEach((e) => {
      if (!prevYearEnterprises.find((p) => p.id === e.id)) {
        newIds.add(e.id);
      }
    });
    shouldAnimate = newIds.size > 0;
  }

  enterpriseMap.renderMarkers(filteredEnterprises, {
    animate: shouldAnimate,
    newEnterpriseIds: newIds,
  });

  enterpriseMap.updateMarkersVisibility(filteredEnterprises);

  if (enterpriseMap.showRelations) {
    renderRelationsForEnterprises(filteredEnterprises);
  }

  if (currentSelectionBounds) {
    const selectedEnterprises = enterpriseMap.getEnterprisesInBounds(
      currentSelectionBounds,
    );
    showSelectionSummary(selectedEnterprises);
  }
}

function updateTimelineStats(year) {
  const yearEnterprises = filterEnterprisesByYear(allEnterprises, year);
  const stats = calculateStatistics(yearEnterprises);

  const prevYearEnterprises =
    year > yearRange.min
      ? filterEnterprisesByYear(allEnterprises, year - 1)
      : [];
  const newCount = yearEnterprises.length - prevYearEnterprises.length;

  document.getElementById("timeline-enterprise-count").textContent =
    stats.totalEnterprises;
  document.getElementById("timeline-investment-count").textContent =
    stats.totalInvestment;
  document.getElementById("timeline-new-count").textContent = "+" + newCount;
}

function handleChainClick(sector) {
  if (selectedChainSector === sector) {
    clearChainSelection();
    return;
  }

  selectedChainSector = sector;

  document.querySelectorAll(".chain-item").forEach((item) => {
    item.classList.remove("active");
  });
  document
    .querySelector('.chain-item[data-sector="' + sector + '"]')
    .classList.add("active");

  filterManager.setSectorFilter(sector);
  enterpriseMap.highlightSector(sector);
}

function clearChainSelection() {
  selectedChainSector = null;

  document.querySelectorAll(".chain-item").forEach((item) => {
    item.classList.remove("active");
  });

  filterManager.setSectorFilter(null);
  enterpriseMap.clearSectorHighlight();
}

function applyFilters(resetRelations) {
  resetRelations = resetRelations || false;
  filteredEnterprises = filterManager.filter(allEnterprises);
  enterpriseMap.updateMarkersVisibility(filteredEnterprises);
  updateStatistics(filteredEnterprises);
  updateChainBar(filteredEnterprises);
  if (enterpriseMap.showRelations || resetRelations) {
    renderRelationsForEnterprises(filteredEnterprises);
  }

  if (currentSelectionBounds) {
    const selectedEnterprises = enterpriseMap.getEnterprisesInBounds(
      currentSelectionBounds,
    );
    showSelectionSummary(selectedEnterprises);
  }
}

function renderRelationsForEnterprises(enterprises) {
  const relations = getRelationsForEnterprises(
    enterprises,
    SUPPLY_CHAIN_RELATIONS,
  );
  enterpriseMap.renderRelationLines(relations, enterprises);
}

function updateStatistics(enterprises) {
  const stats = calculateStatistics(enterprises);

  animateNumber("total-enterprises", stats.totalEnterprises);
  animateNumber("operational-count", stats.operationalCount);
  animateNumber("total-investment", stats.totalInvestment, 0);
  animateNumber("total-output", stats.totalOutput, 0);
}

function updateChainBar(enterprises) {
  const stats = calculateStatistics(enterprises);

  for (const sector of Object.keys(SECTOR_CONFIG)) {
    const sectorStats = stats.sectorStats[sector];
    document.getElementById("chain-" + sector + "-count").textContent =
      sectorStats.count + "家";
    document.getElementById("chain-" + sector + "-invest").textContent =
      sectorStats.investment + "亿";
  }
}

function renderChainBar() {
  updateChainBar(allEnterprises);
}

const _animationFrameMap = {};

function animateNumber(elementId, targetValue, decimals) {
  decimals = decimals || 0;
  const element = document.getElementById(elementId);
  if (!element) return;

  if (_animationFrameMap[elementId]) {
    clearTimeout(_animationFrameMap[elementId]);
    _animationFrameMap[elementId] = null;
  }

  const rawText = element.textContent.replace(/,/g, "");
  const startValue = parseFloat(rawText);
  const safeStartValue = isNaN(startValue) ? targetValue : startValue;

  if (Math.abs(safeStartValue - targetValue) < 0.01) {
    element.textContent = targetValue
      .toFixed(decimals)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return;
  }

  const duration = 800;
  const startTime = Date.now();

  function update() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    const currentValue =
      safeStartValue + (targetValue - safeStartValue) * easeProgress;

    element.textContent = currentValue
      .toFixed(decimals)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    if (progress < 1) {
      _animationFrameMap[elementId] = setTimeout(update, 16);
    } else {
      _animationFrameMap[elementId] = null;
    }
  }

  update();
}

function showDetailPanel(enterprise) {
  const requestId = ++_detailRequestId;
  const panel = document.getElementById("detail-panel");
  const content = document.getElementById("detail-content");
  const sectorName = SECTOR_CONFIG[enterprise.sector].name;
  const statusName = STATUS_CONFIG[enterprise.status].name;

  const upstreamIds = getUpstreamEnterpriseIds(
    enterprise.id,
    enterpriseMap.currentRelations,
  );
  const downstreamIds = getDownstreamEnterpriseIds(
    enterprise.id,
    enterpriseMap.currentRelations,
  );
  const gaps = analyzeChainGapsForEnterprise(
    enterprise,
    filteredEnterprises,
    enterpriseMap.currentRelations,
  );

  const upstreamEnterprises = allEnterprises.filter(
    (e) =>
      upstreamIds.has(e.id) && filteredEnterprises.find((fe) => fe.id === e.id),
  );
  const downstreamEnterprises = allEnterprises.filter(
    (e) =>
      downstreamIds.has(e.id) &&
      filteredEnterprises.find((fe) => fe.id === e.id),
  );

  let upstreamHtml = "";
  if (upstreamEnterprises.length > 0) {
    upstreamHtml =
      '<div class="related-enterprises-list"><div class="related-enterprises-title">上游供应商</div>';
    upstreamEnterprises.forEach((e) => {
      upstreamHtml +=
        '<div class="related-enterprise-item upstream" onclick="jumpToEnterprise(' +
        e.id +
        ')">' +
        '<span class="related-direction-label upstream">上游</span>' +
        '<span class="color-dot ' +
        e.sector +
        '"></span>' +
        "<span>" +
        e.name +
        "</span>" +
        "</div>";
    });
    upstreamHtml += "</div>";
  }

  let downstreamHtml = "";
  if (downstreamEnterprises.length > 0) {
    downstreamHtml =
      '<div class="related-enterprises-list"><div class="related-enterprises-title">下游客户</div>';
    downstreamEnterprises.forEach((e) => {
      downstreamHtml +=
        '<div class="related-enterprise-item downstream" onclick="jumpToEnterprise(' +
        e.id +
        ')">' +
        '<span class="related-direction-label downstream">下游</span>' +
        '<span class="color-dot ' +
        e.sector +
        '"></span>' +
        "<span>" +
        e.name +
        "</span>" +
        "</div>";
    });
    downstreamHtml += "</div>";
  }

  const linkedSectors = new Set([
    ...upstreamEnterprises.map((e) => e.sector),
    ...downstreamEnterprises.map((e) => e.sector),
  ]);

  let chainStatusHtml =
    '<div class="related-enterprises-list"><div class="related-enterprises-title">产业链协作状态</div>';
  const flow = CHAIN_FLOW[enterprise.sector];

  if (flow.upstream.length > 0) {
    chainStatusHtml +=
      '<div style="margin-bottom:6px;"><span style="color:#94a3b8;font-size:12px;">上游：</span>';
    flow.upstream.forEach((s) => {
      const config = SECTOR_CONFIG[s];
      if (linkedSectors.has(s) || gaps.upstream.includes(s)) {
        chainStatusHtml += gaps.upstream.includes(s)
          ? '<span class="chain-gap-tag">' + config.name + "</span>"
          : '<span class="chain-linked-tag">' + config.name + "</span>";
      } else {
        chainStatusHtml +=
          '<span class="chain-gap-tag">' + config.name + "</span>";
      }
    });
    chainStatusHtml += "</div>";
  }

  if (flow.downstream.length > 0) {
    chainStatusHtml +=
      '<div><span style="color:#94a3b8;font-size:12px;">下游：</span>';
    flow.downstream.forEach((s) => {
      const config = SECTOR_CONFIG[s];
      if (linkedSectors.has(s) || gaps.downstream.includes(s)) {
        chainStatusHtml += gaps.downstream.includes(s)
          ? '<span class="chain-gap-tag">' + config.name + "</span>"
          : '<span class="chain-linked-tag">' + config.name + "</span>";
      } else {
        chainStatusHtml +=
          '<span class="chain-gap-tag">' + config.name + "</span>";
      }
    });
    chainStatusHtml += "</div>";
  }
  chainStatusHtml += "</div>";

  const totalGaps = gaps.upstream.length + gaps.downstream.length;
  let gapAnalysisHtml = "";
  if (totalGaps > 0) {
    const gapNames = [
      ...gaps.upstream.map((s) => SECTOR_CONFIG[s].name),
      ...gaps.downstream.map((s) => SECTOR_CONFIG[s].name),
    ].join("、");
    gapAnalysisHtml =
      '<div class="related-enterprises-list">' +
      '<div class="related-enterprises-title">招商缺口提示</div>' +
      '<div style="padding:8px;background:rgba(239,68,68,0.1);border-radius:6px;border:1px solid rgba(239,68,68,0.2);font-size:12px;color:#f87171;line-height:1.6;">' +
      "该企业在 <b>" +
      gapNames +
      "</b> 环节缺少直接配套企业，属于重点招商补链方向。" +
      "</div>" +
      "</div>";
  }

  if (requestId !== _detailRequestId) return;

  content.innerHTML =
    '<div class="detail-name">' +
    enterprise.name +
    "</div>" +
    '<div class="detail-section">' +
    '<div class="detail-row">' +
    '<span class="detail-label">产业链环节</span>' +
    '<span class="detail-value">' +
    '<span class="detail-sector-tag sector-' +
    enterprise.sector +
    '">' +
    sectorName +
    "</span>" +
    "</span>" +
    "</div>" +
    '<div class="detail-row">' +
    '<span class="detail-label">投产状态</span>' +
    '<span class="detail-value">' +
    '<span class="status-tag status-' +
    enterprise.status +
    '">' +
    statusName +
    "</span>" +
    "</span>" +
    "</div>" +
    '<div class="detail-row">' +
    '<span class="detail-label">落地年份</span>' +
    '<span class="detail-value">' +
    enterprise.year +
    "年</span>" +
    "</div>" +
    "</div>" +
    '<div class="detail-section">' +
    '<div class="detail-row">' +
    '<span class="detail-label">投资额</span>' +
    '<span class="detail-value" style="color: #fbbf24; font-size: 16px; font-weight: 600;">' +
    enterprise.investment +
    " 亿元" +
    "</span>" +
    "</div>" +
    '<div class="detail-row">' +
    '<span class="detail-label">达产产值</span>' +
    '<span class="detail-value" style="color: #60a5fa; font-size: 16px; font-weight: 600;">' +
    enterprise.output +
    " 亿元" +
    "</span>" +
    "</div>" +
    "</div>" +
    '<div class="detail-section">' +
    '<div class="detail-row">' +
    '<span class="detail-label">企业地址</span>' +
    '<span class="detail-value">' +
    enterprise.address +
    "</span>" +
    "</div>" +
    '<div class="detail-row">' +
    '<span class="detail-label">经纬度</span>' +
    '<span class="detail-value">' +
    enterprise.lng.toFixed(4) +
    ", " +
    enterprise.lat.toFixed(4) +
    "</span>" +
    "</div>" +
    "</div>" +
    chainStatusHtml +
    upstreamHtml +
    downstreamHtml +
    gapAnalysisHtml;

  panel.style.display = "block";
  panel.classList.remove("hidden");
}

function hideDetailPanel() {
  document.getElementById("detail-panel").style.display = "none";
}

function showSelectionSummary(selectedEnterprises) {
  const panel = document.getElementById("selection-summary");
  const content = document.getElementById("summary-content");

  if (selectedEnterprises.length === 0) {
    content.innerHTML =
      '<div class="summary-total-row">' +
      '<div class="summary-total-value">0</div>' +
      '<div class="summary-total-label">框选区域内暂无企业</div>' +
      "</div>";
  } else {
    const stats = calculateStatistics(selectedEnterprises);
    const analysis = analyzeClusterAndGaps(
      stats.sectorStats,
      stats.totalEnterprises,
    );

    const clusterSectorKeys = new Set(
      analysis.clusterSectors.map((s) => s.key),
    );
    const gapSectorKeys = new Set(analysis.gapSectors.map((s) => s.key));

    let sectorRowsHtml = "";
    const sortedSectors = Object.keys(SECTOR_CONFIG).sort(function (a, b) {
      return SECTOR_CONFIG[a].order - SECTOR_CONFIG[b].order;
    });

    sortedSectors.forEach(function (sector) {
      const sectorStats = stats.sectorStats[sector];
      const sectorName = SECTOR_CONFIG[sector].name;

      let rowClass = "";
      let badgeHtml = "";

      if (clusterSectorKeys.has(sector)) {
        rowClass = "cluster";
        badgeHtml = '<span class="summary-badge badge-cluster">扎堆</span>';
      } else if (gapSectorKeys.has(sector)) {
        rowClass = "gap";
        badgeHtml = '<span class="summary-badge badge-gap">补链</span>';
      }

      sectorRowsHtml +=
        '<div class="summary-sector-row ' +
        rowClass +
        '">' +
        '<div class="summary-sector-info">' +
        '<span class="color-dot ' +
        sector +
        '"></span>' +
        '<span class="summary-sector-name">' +
        sectorName +
        "</span>" +
        badgeHtml +
        "</div>" +
        "<div>" +
        '<span class="summary-sector-count">' +
        sectorStats.count +
        "家</span>" +
        '<span style="margin: 0 8px; color: #475569;">|</span>' +
        '<span class="summary-sector-invest">' +
        sectorStats.investment +
        "亿</span>" +
        "</div>" +
        "</div>";
    });

    let analysisHtml = "";
    if (analysis.clusterSectors.length > 0 || analysis.gapSectors.length > 0) {
      analysisHtml =
        '<div class="analysis-section"><div class="analysis-title">产业链分析</div>';

      if (analysis.clusterSectors.length > 0) {
        const clusterNames = analysis.clusterSectors
          .map(function (s) {
            return SECTOR_CONFIG[s.key].name;
          })
          .join("、");
        analysisHtml +=
          '<div class="analysis-item">' +
          "<span>•</span>" +
          '<span><span class="highlight">' +
          clusterNames +
          "</span> 环节企业扎堆，集聚效应明显</span>" +
          "</div>";
      }

      if (analysis.gapSectors.length > 0) {
        const gapNames = analysis.gapSectors
          .map(function (s) {
            return SECTOR_CONFIG[s.key].name;
          })
          .join("、");
        analysisHtml +=
          '<div class="analysis-item">' +
          "<span>•</span>" +
          '<span><span class="highlight">' +
          gapNames +
          "</span> 环节企业较少，属于补链重点方向</span>" +
          "</div>";
      }

      analysisHtml += "</div>";
    }

    content.innerHTML =
      '<div class="summary-total-row">' +
      '<div class="summary-total-value">' +
      stats.totalEnterprises +
      "</div>" +
      '<div class="summary-total-label">区域内企业总数</div>' +
      "</div>" +
      '<div class="summary-total-row" style="background: rgba(59, 130, 246, 0.1);">' +
      '<div class="summary-total-value" style="color: #60a5fa;">' +
      stats.totalInvestment +
      "</div>" +
      '<div class="summary-total-label">总投资额(亿元)</div>' +
      "</div>" +
      '<div class="summary-sector-section">' +
      sectorRowsHtml +
      "</div>" +
      '<div class="detail-section">' +
      '<div class="detail-row">' +
      '<span class="detail-label">已投产企业</span>' +
      '<span class="detail-value" style="color: #34d399;">' +
      stats.operationalCount +
      " 家</span>" +
      "</div>" +
      '<div class="detail-row">' +
      '<span class="detail-label">建设中企业</span>' +
      '<span class="detail-value" style="color: #fbbf24;">' +
      (stats.totalEnterprises - stats.operationalCount) +
      " 家</span>" +
      "</div>" +
      '<div class="detail-row">' +
      '<span class="detail-label">达产产值</span>' +
      '<span class="detail-value" style="color: #60a5fa;">' +
      stats.totalOutput +
      " 亿元</span>" +
      "</div>" +
      "</div>" +
      analysisHtml;
  }

  panel.style.display = "block";
  panel.classList.remove("hidden");
}

function hideSelectionSummary() {
  document.getElementById("selection-summary").style.display = "none";
  currentSelectionBounds = null;
  if (drawEnabled) {
    disableDrawMode();
  }
}

function enableDrawMode() {
  drawEnabled = true;
  currentSelectionBounds = null;
  enterpriseMap.enableDrawControl();
  document.getElementById("enable-draw").style.display = "none";
  document.getElementById("disable-draw").style.display = "block";
}

function disableDrawMode() {
  drawEnabled = false;
  currentSelectionBounds = null;
  enterpriseMap.disableDrawControl();
  document.getElementById("enable-draw").style.display = "block";
  document.getElementById("disable-draw").style.display = "none";
  document.getElementById("selection-summary").style.display = "none";
}
