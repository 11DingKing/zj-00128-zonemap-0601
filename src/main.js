import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import './styles/main.css';

import { ENTERPRISES_DATA, SUPPLY_CHAIN_RELATIONS, SECTOR_CONFIG } from './data/enterprises.js';
import {
  getYearRange,
  filterEnterprisesByYear,
  getRelationsForEnterprises,
  calculateStatistics,
  analyzeClusterAndGaps,
} from './utils/helpers.js';
import { EnterpriseMap } from './modules/EnterpriseMap.js';
import { FilterManager } from './modules/FilterManager.js';
import { TimelineManager } from './modules/TimelineManager.js';
import {
  updateStatistics,
  updateChainBar,
  showDetailPanel,
  hideDetailPanel,
  showSelectionSummary,
  hideSelectionSummary,
} from './modules/UIPanels.js';

let enterpriseMap = null;
let filterManager = null;
let timelineManager = null;
let allEnterprises = [];
let filteredEnterprises = [];
let selectedChainSector = null;
let drawEnabled = false;
let currentSelectionBounds = null;
// eslint-disable-next-line no-unused-vars
let currentView = 'current';

document.addEventListener('DOMContentLoaded', function () {
  init();
});

function init() {
  allEnterprises = ENTERPRISES_DATA;
  filteredEnterprises = [...allEnterprises];
  const yearRange = getYearRange(allEnterprises);

  enterpriseMap = new EnterpriseMap('map').init();
  filterManager = new FilterManager().init();
  timelineManager = new TimelineManager({
    yearRange,
    allEnterprises,
    onYearChange: handleTimelineYearChange,
  }).init();

  enterpriseMap.onMarkerClick = (enterprise) => {
    showDetailPanel(
      enterprise,
      allEnterprises,
      filteredEnterprises,
      enterpriseMap.currentRelations,
    );
  };

  enterpriseMap.onSelectionComplete = (selectedEnterprises, bounds) => {
    currentSelectionBounds = bounds;
    showSelectionSummary(selectedEnterprises, calculateStatistics, analyzeClusterAndGaps);
  };

  filterManager.onFilterChange = () => {
    applyFilters();
  };

  updateStatistics(allEnterprises, calculateStatistics);
  updateChainBar(allEnterprises, calculateStatistics);
  enterpriseMap.renderMarkers(allEnterprises);
  renderRelationsForEnterprises(allEnterprises);
  bindUIEvents();

  window.showEnterpriseDetail = (id) => {
    const enterprise = allEnterprises.find((e) => e.id === id);
    if (enterprise) {
      showDetailPanel(
        enterprise,
        allEnterprises,
        filteredEnterprises,
        enterpriseMap.currentRelations,
      );
      enterpriseMap.showEnterpriseDetail(enterprise);
    }
  };

  window.jumpToEnterprise = (id) => {
    window.showEnterpriseDetail(id);
  };
}

function handleTimelineYearChange(year) {
  const previousYear = filterManager.getMaxYear();
  filterManager.setMaxYear(year, false);

  filteredEnterprises = filterManager.filter(allEnterprises);
  updateStatistics(filteredEnterprises, calculateStatistics);
  updateChainBar(filteredEnterprises, calculateStatistics);

  const yearEnterprises = filterEnterprisesByYear(allEnterprises, year);
  const prevYearEnterprises = previousYear
    ? filterEnterprisesByYear(allEnterprises, previousYear)
    : null;

  let shouldAnimate = false;
  const newIds = new Set();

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
    const selectedEnterprises = enterpriseMap.getEnterprisesInBounds(currentSelectionBounds);
    showSelectionSummary(selectedEnterprises, calculateStatistics, analyzeClusterAndGaps);
  }
}

function bindUIEvents() {
  document.getElementById('zoom-in').addEventListener('click', () => {
    enterpriseMap.zoomIn();
  });

  document.getElementById('zoom-out').addEventListener('click', () => {
    enterpriseMap.zoomOut();
  });

  document.getElementById('fit-bounds').addEventListener('click', () => {
    enterpriseMap.fitAllMarkers();
  });

  document.querySelectorAll('.chain-item').forEach((item) => {
    item.addEventListener('click', () => {
      const sector = item.dataset.sector;
      handleChainClick(sector);
    });
  });

  document.getElementById('clear-chain-select').addEventListener('click', () => {
    clearChainSelection();
  });

  document.getElementById('close-detail').addEventListener('click', () => {
    hideDetailPanel();
    enterpriseMap.clearEnterpriseHighlight();
  });

  document.getElementById('close-selection').addEventListener('click', () => {
    hideSelectionSummary();
    currentSelectionBounds = null;
    if (drawEnabled) {
      disableDrawMode();
    }
  });

  document.getElementById('enable-draw').addEventListener('click', () => {
    enableDrawMode();
  });

  document.getElementById('disable-draw').addEventListener('click', () => {
    disableDrawMode();
  });

  document.querySelectorAll('.view-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchView(btn.dataset.view);
    });
  });

  document.getElementById('show-relations').addEventListener('change', (e) => {
    enterpriseMap.setShowRelations(e.target.checked);
    if (e.target.checked) {
      renderRelationsForEnterprises(filteredEnterprises);
    }
  });

  document.querySelectorAll('.size-map-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const metric = btn.dataset.map;
      document.querySelectorAll('.size-map-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.map === metric);
      });
      enterpriseMap.setSizeMetric(metric);
    });
  });
}

function switchView(view) {
  currentView = view;

  document.querySelectorAll('.view-toggle-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });

  const timelineBar = document.getElementById('timeline-bar');
  const showRelationsCheckbox = document.getElementById('show-relations');

  if (view === 'current') {
    timelineBar.style.display = 'none';
    showRelationsCheckbox.checked = true;
    showRelationsCheckbox.parentElement.style.display = 'flex';
    enterpriseMap.setShowRelations(true);
    filterManager.setMaxYear(null);
    enterpriseMap.clearEnterpriseHighlight();
    applyFilters(true);
  } else if (view === 'timeline') {
    timelineBar.style.display = 'flex';
    showRelationsCheckbox.checked = false;
    showRelationsCheckbox.parentElement.style.display = 'flex';
    enterpriseMap.setShowRelations(false);
    enterpriseMap.clearEnterpriseHighlight();
    timelineManager.setYear(timelineManager.currentYear);
  } else if (view === 'network') {
    timelineBar.style.display = 'none';
    showRelationsCheckbox.checked = true;
    showRelationsCheckbox.parentElement.style.display = 'none';
    enterpriseMap.setShowRelations(true);
    filterManager.setMaxYear(null);
    applyFilters(true);
  } else if (view === 'combined') {
    timelineBar.style.display = 'flex';
    showRelationsCheckbox.checked = true;
    showRelationsCheckbox.parentElement.style.display = 'flex';
    enterpriseMap.setShowRelations(true);
    enterpriseMap.clearEnterpriseHighlight();
    timelineManager.setYear(timelineManager.currentYear);
  }
}

function handleChainClick(sector) {
  if (selectedChainSector === sector) {
    clearChainSelection();
    return;
  }

  selectedChainSector = sector;

  document.querySelectorAll('.chain-item').forEach((item) => {
    item.classList.remove('active');
  });
  document.querySelector('.chain-item[data-sector="' + sector + '"]').classList.add('active');

  filterManager.setSectorFilter(sector);
  enterpriseMap.highlightSector(sector);
}

function clearChainSelection() {
  selectedChainSector = null;

  document.querySelectorAll('.chain-item').forEach((item) => {
    item.classList.remove('active');
  });

  filterManager.setSectorFilter(null);
  enterpriseMap.clearSectorHighlight();
}

function applyFilters(resetRelations = false) {
  filteredEnterprises = filterManager.filter(allEnterprises);
  enterpriseMap.updateMarkersVisibility(filteredEnterprises);
  updateStatistics(filteredEnterprises, calculateStatistics);
  updateChainBar(filteredEnterprises, calculateStatistics);
  if (enterpriseMap.showRelations || resetRelations) {
    renderRelationsForEnterprises(filteredEnterprises);
  }

  if (currentSelectionBounds) {
    const selectedEnterprises = enterpriseMap.getEnterprisesInBounds(currentSelectionBounds);
    showSelectionSummary(selectedEnterprises, calculateStatistics, analyzeClusterAndGaps);
  }
}

function renderRelationsForEnterprises(enterprises) {
  const relations = getRelationsForEnterprises(enterprises, SUPPLY_CHAIN_RELATIONS);
  enterpriseMap.renderRelationLines(relations, enterprises);
}

function enableDrawMode() {
  drawEnabled = true;
  currentSelectionBounds = null;
  enterpriseMap.enableDrawControl();
  document.getElementById('enable-draw').style.display = 'none';
  document.getElementById('disable-draw').style.display = 'block';
}

function disableDrawMode() {
  drawEnabled = false;
  currentSelectionBounds = null;
  enterpriseMap.disableDrawControl();
  document.getElementById('enable-draw').style.display = 'block';
  document.getElementById('disable-draw').style.display = 'none';
  document.getElementById('selection-summary').style.display = 'none';
}

// 防止 SECTOR_CONFIG 被 tree-shaking（间接保证数据完整加载）
void SECTOR_CONFIG;
