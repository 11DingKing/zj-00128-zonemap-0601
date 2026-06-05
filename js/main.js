let enterpriseMap = null;
let filterManager = null;
let allEnterprises = [];
let filteredEnterprises = [];
let selectedChainSector = null;
let drawEnabled = false;

document.addEventListener('DOMContentLoaded', function() {
    init();
});

function init() {
    allEnterprises = ENTERPRISES_DATA;
    filteredEnterprises = [...allEnterprises];

    enterpriseMap = new EnterpriseMap('map').init();
    filterManager = new FilterManager().init();

    enterpriseMap.onMarkerClick = (enterprise) => {
        showDetailPanel(enterprise);
    };

    enterpriseMap.onSelectionComplete = (selectedEnterprises, bounds) => {
        showSelectionSummary(selectedEnterprises);
    };

    filterManager.onFilterChange = () => {
        applyFilters();
    };

    renderChainBar();
    updateStatistics(allEnterprises);
    enterpriseMap.renderMarkers(allEnterprises);
    bindUIEvents();

    window.showEnterpriseDetail = (id) => {
        const enterprise = allEnterprises.find(e => e.id === id);
        if (enterprise) {
            showDetailPanel(enterprise);
            enterpriseMap.showEnterpriseDetail(enterprise);
        }
    };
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

    document.querySelectorAll('.chain-item').forEach(item => {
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
    });

    document.getElementById('close-selection').addEventListener('click', () => {
        hideSelectionSummary();
    });

    document.getElementById('enable-draw').addEventListener('click', () => {
        enableDrawMode();
    });

    document.getElementById('disable-draw').addEventListener('click', () => {
        disableDrawMode();
    });
}

function handleChainClick(sector) {
    if (selectedChainSector === sector) {
        clearChainSelection();
        return;
    }

    selectedChainSector = sector;

    document.querySelectorAll('.chain-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`.chain-item[data-sector="${sector}"]`).classList.add('active');

    enterpriseMap.highlightSector(sector);
    filterManager.setSectorFilter(sector);
}

function clearChainSelection() {
    selectedChainSector = null;

    document.querySelectorAll('.chain-item').forEach(item => {
        item.classList.remove('active');
    });

    enterpriseMap.clearSectorHighlight();
    filterManager.setSectorFilter(null);
}

function applyFilters() {
    filteredEnterprises = filterManager.filter(allEnterprises);
    enterpriseMap.updateMarkersVisibility(filteredEnterprises);
    updateStatistics(filteredEnterprises);
    updateChainBar(filteredEnterprises);
}

function updateStatistics(enterprises) {
    const stats = calculateStatistics(enterprises);

    animateNumber('total-enterprises', stats.totalEnterprises);
    animateNumber('operational-count', stats.operationalCount);
    animateNumber('total-investment', stats.totalInvestment, 0);
    animateNumber('total-output', stats.totalOutput, 0);
}

function updateChainBar(enterprises) {
    const stats = calculateStatistics(enterprises);

    for (const sector of Object.keys(SECTOR_CONFIG)) {
        const sectorStats = stats.sectorStats[sector];
        document.getElementById(`chain-${sector}-count`).textContent = `${sectorStats.count}家`;
        document.getElementById(`chain-${sector}-invest`).textContent = `${sectorStats.investment}亿`;
    }
}

function renderChainBar() {
    updateChainBar(allEnterprises);
}

function animateNumber(elementId, targetValue, decimals = 0) {
    const element = document.getElementById(elementId);
    const startValue = parseFloat(element.textContent.replace(/,/g, '')) || 0;
    const duration = 800;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentValue = startValue + (targetValue - startValue) * easeProgress;
        
        element.textContent = currentValue.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

function showDetailPanel(enterprise) {
    const panel = document.getElementById('detail-panel');
    const content = document.getElementById('detail-content');
    const sectorName = SECTOR_CONFIG[enterprise.sector].name;
    const statusName = STATUS_CONFIG[enterprise.status].name;

    content.innerHTML = `
        <div class="detail-name">${enterprise.name}</div>
        
        <div class="detail-section">
            <div class="detail-row">
                <span class="detail-label">产业链环节</span>
                <span class="detail-value">
                    <span class="detail-sector-tag sector-${enterprise.sector}">${sectorName}</span>
                </span>
            </div>
            <div class="detail-row">
                <span class="detail-label">投产状态</span>
                <span class="detail-value">
                    <span class="status-tag status-${enterprise.status}">${statusName}</span>
                </span>
            </div>
        </div>

        <div class="detail-section">
            <div class="detail-row">
                <span class="detail-label">投资额</span>
                <span class="detail-value" style="color: #fbbf24; font-size: 16px; font-weight: 600;">
                    ${enterprise.investment} 亿元
                </span>
            </div>
            <div class="detail-row">
                <span class="detail-label">达产产值</span>
                <span class="detail-value" style="color: #60a5fa; font-size: 16px; font-weight: 600;">
                    ${enterprise.output} 亿元
                </span>
            </div>
        </div>

        <div class="detail-section">
            <div class="detail-row">
                <span class="detail-label">企业地址</span>
                <span class="detail-value">${enterprise.address}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">经纬度</span>
                <span class="detail-value">${enterprise.lng.toFixed(4)}, ${enterprise.lat.toFixed(4)}</span>
            </div>
        </div>
    `;

    panel.style.display = 'block';
    panel.classList.remove('hidden');
}

function hideDetailPanel() {
    document.getElementById('detail-panel').style.display = 'none';
}

function showSelectionSummary(selectedEnterprises) {
    const panel = document.getElementById('selection-summary');
    const content = document.getElementById('summary-content');

    if (selectedEnterprises.length === 0) {
        content.innerHTML = `
            <div class="summary-total-row">
                <div class="summary-total-value">0</div>
                <div class="summary-total-label">框选区域内暂无企业</div>
            </div>
        `;
    } else {
        const stats = calculateStatistics(selectedEnterprises);
        const analysis = analyzeClusterAndGaps(stats.sectorStats, stats.totalEnterprises);

        const clusterSectorKeys = new Set(analysis.clusterSectors.map(s => s.key));
        const gapSectorKeys = new Set(analysis.gapSectors.map(s => s.key));

        let sectorRowsHtml = '';
        for (const sector of Object.keys(SECTOR_CONFIG).sort((a, b) => SECTOR_CONFIG[a].order - SECTOR_CONFIG[b].order)) {
            const sectorStats = stats.sectorStats[sector];
            const sectorName = SECTOR_CONFIG[sector].name;
            
            let rowClass = '';
            let badgeHtml = '';
            
            if (clusterSectorKeys.has(sector)) {
                rowClass = 'cluster';
                badgeHtml = '<span class="summary-badge badge-cluster">扎堆</span>';
            } else if (gapSectorKeys.has(sector)) {
                rowClass = 'gap';
                badgeHtml = '<span class="summary-badge badge-gap">补链</span>';
            }

            sectorRowsHtml += `
                <div class="summary-sector-row ${rowClass}">
                    <div class="summary-sector-info">
                        <span class="color-dot ${sector}"></span>
                        <span class="summary-sector-name">${sectorName}</span>
                        ${badgeHtml}
                    </div>
                    <div>
                        <span class="summary-sector-count">${sectorStats.count}家</span>
                        <span style="margin: 0 8px; color: #475569;">|</span>
                        <span class="summary-sector-invest">${sectorStats.investment}亿</span>
                    </div>
                </div>
            `;
        }

        let analysisHtml = '';
        if (analysis.clusterSectors.length > 0 || analysis.gapSectors.length > 0) {
            analysisHtml = '<div class="analysis-section"><div class="analysis-title">产业链分析</div>';
            
            if (analysis.clusterSectors.length > 0) {
                const clusterNames = analysis.clusterSectors.map(s => SECTOR_CONFIG[s.key].name).join('、');
                analysisHtml += `
                    <div class="analysis-item">
                        <span>•</span>
                        <span><span class="highlight">${clusterNames}</span> 环节企业扎堆，集聚效应明显</span>
                    </div>
                `;
            }
            
            if (analysis.gapSectors.length > 0) {
                const gapNames = analysis.gapSectors.map(s => SECTOR_CONFIG[s.key].name).join('、');
                analysisHtml += `
                    <div class="analysis-item">
                        <span>•</span>
                        <span><span class="highlight">${gapNames}</span> 环节企业较少，属于补链重点方向</span>
                    </div>
                `;
            }
            
            analysisHtml += '</div>';
        }

        content.innerHTML = `
            <div class="summary-total-row">
                <div class="summary-total-value">${stats.totalEnterprises}</div>
                <div class="summary-total-label">区域内企业总数</div>
            </div>

            <div class="summary-total-row" style="background: rgba(59, 130, 246, 0.1);">
                <div class="summary-total-value" style="color: #60a5fa;">${stats.totalInvestment}</div>
                <div class="summary-total-label">总投资额(亿元)</div>
            </div>

            <div class="summary-sector-section">
                ${sectorRowsHtml}
            </div>

            <div class="detail-section">
                <div class="detail-row">
                    <span class="detail-label">已投产企业</span>
                    <span class="detail-value" style="color: #34d399;">${stats.operationalCount} 家</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">建设中企业</span>
                    <span class="detail-value" style="color: #fbbf24;">${stats.totalEnterprises - stats.operationalCount} 家</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">达产产值</span>
                    <span class="detail-value" style="color: #60a5fa;">${stats.totalOutput} 亿元</span>
                </div>
            </div>

            ${analysisHtml}
        `;
    }

    panel.style.display = 'block';
    panel.classList.remove('hidden');
}

function hideSelectionSummary() {
    document.getElementById('selection-summary').style.display = 'none';
    if (drawEnabled) {
        disableDrawMode();
    }
}

function enableDrawMode() {
    drawEnabled = true;
    enterpriseMap.enableDrawControl();
    document.getElementById('enable-draw').style.display = 'none';
    document.getElementById('disable-draw').style.display = 'block';
}

function disableDrawMode() {
    drawEnabled = false;
    enterpriseMap.disableDrawControl();
    document.getElementById('enable-draw').style.display = 'block';
    document.getElementById('disable-draw').style.display = 'none';
    hideSelectionSummary();
}
