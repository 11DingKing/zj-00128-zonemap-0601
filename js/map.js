class EnterpriseMap {
    constructor(containerId) {
        this.map = null;
        this.markers = [];
        this.relationLines = [];
        this.drawControl = null;
        this.drawnItems = null;
        this.selectedSector = null;
        this.selectedEnterpriseId = null;
        this.containerId = containerId;
        this.onMarkerClick = null;
        this.onSelectionComplete = null;
        this.showRelations = true;
        this.currentRelations = [];
        this.svgLayer = null;
    }

    init() {
        this.map = L.map(this.containerId, {
            zoomControl: false,
            attributionControl: false,
            minZoom: 13,
            maxZoom: 18
        }).setView([28.45, 119.935], 14);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(this.map);

        this.drawnItems = new L.FeatureGroup();
        this.map.addLayer(this.drawnItems);

        this._initSvgOverlay();

        this.drawControl = new L.Control.Draw({
            draw: {
                polygon: false,
                polyline: false,
                circle: false,
                marker: false,
                circlemarker: false,
                rectangle: {
                    shapeOptions: {
                        color: '#60a5fa',
                        fillColor: '#60a5fa',
                        fillOpacity: 0.1,
                        weight: 2
                    }
                }
            },
            edit: {
                featureGroup: this.drawnItems,
                edit: false,
                remove: false
            }
        });

        this.map.on(L.Draw.Event.CREATED, (e) => {
            this.drawnItems.clearLayers();
            const layer = e.layer;
            this.drawnItems.addLayer(layer);

            if (this.onSelectionComplete) {
                const bounds = layer.getBounds();
                const selectedEnterprises = this.getEnterprisesInBounds(bounds);
                this.onSelectionComplete(selectedEnterprises, bounds);
            }
        });

        this.map.on('zoomend moveend', () => {
            this._updateRelationLines();
        });

        return this;
    }

    _initSvgOverlay() {
        const overlayPane = this.map.getPane('overlayPane');
        this.svgLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        this.svgLayer.setAttribute('class', 'relation-svg-layer');
        this.svgLayer.style.pointerEvents = 'none';
        this.svgLayer.style.zIndex = '400';
        this.svgLayer.style.position = 'absolute';
        this.svgLayer.style.top = '0';
        this.svgLayer.style.left = '0';
        this.svgLayer.style.overflow = 'visible';
        overlayPane.appendChild(this.svgLayer);

        this._updateSvgSize();
        this.map.on('resize', () => this._updateSvgSize());
    }

    _updateSvgSize() {
        if (!this.svgLayer) return;
        const size = this.map.getSize();
        this.svgLayer.setAttribute('width', size.x);
        this.svgLayer.setAttribute('height', size.y);
        this.svgLayer.style.width = size.x + 'px';
        this.svgLayer.style.height = size.y + 'px';
    }

    createMarkerIcon(enterprise) {
        const size = this.getMarkerSize(enterprise.investment);
        const color = SECTOR_CONFIG[enterprise.sector].color;
        const innerColor = STATUS_CONFIG[enterprise.status].color;

        const svg = `
            <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
                <circle cx="${size/2}" cy="${size/2}" r="${size/2 - 2}"
                        fill="${color}"
                        opacity="0.85"
                        stroke="${innerColor}"
                        stroke-width="3"/>
                <circle cx="${size/2}" cy="${size/2}" r="${size/4}"
                        fill="${innerColor}"
                        opacity="0.9"/>
            </svg>
        `;

        return L.divIcon({
            html: svg,
            className: 'enterprise-marker',
            iconSize: [size, size],
            iconAnchor: [size/2, size/2]
        });
    }

    getMarkerSize(investment) {
        if (investment >= 100) return 36;
        if (investment >= 50) return 30;
        if (investment >= 30) return 26;
        if (investment >= 10) return 22;
        return 18;
    }

    renderMarkers(enterprises, options = {}) {
        const { animate = false, newEnterpriseIds = null } = options;
        this.clearMarkers();
        this.clearRelationLines();

        enterprises.forEach(enterprise => {
            const icon = this.createMarkerIcon(enterprise);
            const marker = L.marker([enterprise.lat, enterprise.lng], { icon });

            marker.enterpriseData = enterprise;

            const popupContent = this.createPopupContent(enterprise);
            marker.bindPopup(popupContent);

            marker.on('click', () => {
                this._handleMarkerClick(enterprise);
            });

            marker.addTo(this.map);
            this.markers.push(marker);

            if (animate && newEnterpriseIds && newEnterpriseIds.has(enterprise.id)) {
                setTimeout(() => {
                    const el = marker.getElement();
                    if (el) {
                        el.classList.add('animate-appear');
                    }
                }, 50);
            }
        });
    }

    _handleMarkerClick(enterprise) {
        this.highlightEnterpriseRelations(enterprise.id);
        if (this.onMarkerClick) {
            this.onMarkerClick(enterprise);
        }
    }

    createPopupContent(enterprise) {
        const sectorName = SECTOR_CONFIG[enterprise.sector].name;
        const statusName = STATUS_CONFIG[enterprise.status].name;

        return `
            <div class="popup-content">
                <div class="popup-title">${enterprise.name}</div>
                <div class="popup-row">产业链：<span>${sectorName}</span></div>
                <div class="popup-row">投资额：<span>${enterprise.investment}亿元</span></div>
                <div class="popup-row">状态：<span>${statusName}</span></div>
                <div class="popup-row">落地年份：<span>${enterprise.year}年</span></div>
                <div class="popup-more">
                    <a href="javascript:void(0)" onclick="window.showEnterpriseDetail(${enterprise.id})">查看详情 →</a>
                </div>
            </div>
        `;
    }

    clearMarkers() {
        this.markers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.markers = [];
    }

    clearRelationLines() {
        const svg = this.svgLayer;
        if (svg) {
            while (svg.firstChild) {
                svg.removeChild(svg.firstChild);
            }
        }
        this.relationLines = [];
    }

    renderRelationLines(relations, enterprises) {
        this.clearRelationLines();
        this.currentRelations = relations;

        if (!this.showRelations || relations.length === 0) return;

        const enterpriseMap = {};
        enterprises.forEach(e => {
            enterpriseMap[e.id] = e;
        });

        const svg = this.svgLayer;
        if (!svg) return;

        relations.forEach(rel => {
            const fromEnt = enterpriseMap[rel.from];
            const toEnt = enterpriseMap[rel.to];
            if (!fromEnt || !toEnt) return;

            const lineData = {
                relation: rel,
                fromEnterprise: fromEnt,
                toEnterprise: toEnt
            };

            this.relationLines.push(lineData);
        });

        this._updateRelationLines();
    }

    _updateRelationLines() {
        const svg = this.svgLayer;
        if (!svg || this.relationLines.length === 0) return;

        svg.innerHTML = '';

        this._updateSvgSize();

        this.relationLines.forEach(lineData => {
            const { fromEnterprise, toEnterprise, relation } = lineData;

            const fromPoint = this.map.latLngToContainerPoint([fromEnterprise.lat, fromEnterprise.lng]);
            const toPoint = this.map.latLngToContainerPoint([toEnterprise.lat, toEnterprise.lng]);

            const dx = toPoint.x - fromPoint.x;
            const dy = toPoint.y - fromPoint.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 1) return;

            const midX = (fromPoint.x + toPoint.x) / 2;
            const midY = (fromPoint.y + toPoint.y) / 2;
            const curveOffset = dist * 0.1;
            const perpX = -dy / dist * curveOffset;
            const perpY = dx / dist * curveOffset;

            const fromSectorColor = SECTOR_CONFIG[fromEnterprise.sector].color;

            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            const d = `M ${fromPoint.x} ${fromPoint.y} Q ${midX + perpX} ${midY + perpY} ${toPoint.x} ${toPoint.y}`;
            path.setAttribute('d', d);
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke', fromSectorColor);
            path.setAttribute('stroke-width', '2');
            path.setAttribute('stroke-opacity', '0.6');
            path.setAttribute('class', 'chain-relation-line');
            path.setAttribute('data-from', fromEnterprise.id);
            path.setAttribute('data-to', toEnterprise.id);
            path.style.pointerEvents = 'none';

            svg.appendChild(path);
            lineData.pathElement = path;
        });
    }

    updateMarkersVisibility(filteredEnterprises) {
        const filteredIds = new Set(filteredEnterprises.map(e => e.id));

        this.markers.forEach(marker => {
            const enterpriseId = marker.enterpriseData.id;
            if (filteredIds.has(enterpriseId)) {
                if (!this.map.hasLayer(marker)) {
                    marker.addTo(this.map);
                }
                const icon = marker.getElement();
                if (icon) {
                    icon.classList.remove('marker-selected', 'marker-upstream', 'marker-downstream', 'marker-dim', 'marker-highlight');
                    icon.style.opacity = '';
                }
            } else {
                if (this.map.hasLayer(marker)) {
                    this.map.removeLayer(marker);
                }
            }
        });

        this._updateRelationLines();
    }

    highlightEnterpriseRelations(enterpriseId) {
        this.selectedEnterpriseId = enterpriseId;

        const upstreamIds = getUpstreamEnterpriseIds(enterpriseId, this.currentRelations);
        const downstreamIds = getDownstreamEnterpriseIds(enterpriseId, this.currentRelations);
        const relatedIds = new Set([...upstreamIds, ...downstreamIds]);

        this.markers.forEach(marker => {
            const el = marker.getElement();
            if (!el) return;

            el.classList.remove('marker-selected', 'marker-upstream', 'marker-downstream', 'marker-dim', 'marker-highlight');

            const id = marker.enterpriseData.id;
            if (id === enterpriseId) {
                el.classList.add('marker-selected');
            } else if (upstreamIds.has(id)) {
                el.classList.add('marker-upstream');
            } else if (downstreamIds.has(id)) {
                el.classList.add('marker-downstream');
            } else if (relatedIds.size > 0) {
                el.classList.add('marker-dim');
            }
        });

        this.relationLines.forEach(lineData => {
            const path = lineData.pathElement;
            if (!path) return;

            path.classList.remove('highlighted', 'dimmed');

            const fromId = lineData.fromEnterprise.id;
            const toId = lineData.toEnterprise.id;

            if (fromId === enterpriseId || toId === enterpriseId) {
                path.classList.add('highlighted');
            } else if (relatedIds.size > 0) {
                path.classList.add('dimmed');
            }
        });
    }

    clearEnterpriseHighlight() {
        this.selectedEnterpriseId = null;

        this.markers.forEach(marker => {
            const el = marker.getElement();
            if (!el) return;
            el.classList.remove('marker-selected', 'marker-upstream', 'marker-downstream', 'marker-dim', 'marker-highlight');
        });

        this.relationLines.forEach(lineData => {
            const path = lineData.pathElement;
            if (!path) return;
            path.classList.remove('highlighted', 'dimmed');
        });
    }

    highlightSector(sector) {
        this.selectedSector = sector;
        this.clearEnterpriseHighlight();

        this.markers.forEach(marker => {
            const icon = marker.getElement();
            if (icon) {
                if (sector === null || marker.enterpriseData.sector === sector) {
                    icon.classList.add('marker-highlight');
                    icon.style.opacity = '1';
                    icon.classList.remove('marker-dim');
                } else {
                    icon.classList.remove('marker-highlight');
                    icon.classList.add('marker-dim');
                    icon.style.opacity = '0.3';
                }
            }
        });

        if (sector) {
            this.relationLines.forEach(lineData => {
                const path = lineData.pathElement;
                if (!path) return;
                if (lineData.fromEnterprise.sector === sector || lineData.toEnterprise.sector === sector) {
                    path.classList.add('highlighted');
                    path.classList.remove('dimmed');
                } else {
                    path.classList.add('dimmed');
                    path.classList.remove('highlighted');
                }
            });

            const sectorEnterprises = this.markers
                .filter(m => m.enterpriseData.sector === sector)
                .map(m => m.enterpriseData);

            if (sectorEnterprises.length > 0) {
                const bounds = L.latLngBounds(sectorEnterprises.map(e => [e.lat, e.lng]));
                this.map.fitBounds(bounds, { padding: [50, 50] });
            }
        } else {
            this.markers.forEach(marker => {
                const icon = marker.getElement();
                if (icon) {
                    icon.classList.remove('marker-highlight', 'marker-dim');
                    icon.style.opacity = '1';
                }
            });
            this.relationLines.forEach(lineData => {
                const path = lineData.pathElement;
                if (!path) return;
                path.classList.remove('highlighted', 'dimmed');
            });
        }
    }

    clearSectorHighlight() {
        this.highlightSector(null);
    }

    setShowRelations(show) {
        this.showRelations = show;
        if (show) {
            this._updateRelationLines();
        } else {
            this.clearRelationLines();
        }
    }

    enableDrawControl() {
        this.map.addControl(this.drawControl);
    }

    disableDrawControl() {
        this.map.removeControl(this.drawControl);
        this.drawnItems.clearLayers();
    }

    getEnterprisesInBounds(bounds) {
        return this.markers
            .filter(marker => {
                if (!this.map.hasLayer(marker)) return false;
                const latLng = marker.getLatLng();
                return bounds.contains(latLng);
            })
            .map(marker => marker.enterpriseData);
    }

    fitAllMarkers() {
        if (this.markers.length > 0) {
            const visibleMarkers = this.markers.filter(m => this.map.hasLayer(m));
            const bounds = L.latLngBounds(visibleMarkers.map(m => m.getLatLng()));
            this.map.fitBounds(bounds, { padding: [50, 50] });
        }
    }

    zoomIn() {
        this.map.zoomIn();
    }

    zoomOut() {
        this.map.zoomOut();
    }

    showEnterpriseDetail(enterprise) {
        this.map.panTo([enterprise.lat, enterprise.lng]);

        const marker = this.markers.find(m => m.enterpriseData.id === enterprise.id);
        if (marker) {
            marker.openPopup();
        }
    }
}
