class EnterpriseMap {
    constructor(containerId) {
        this.map = null;
        this.markers = [];
        this.drawControl = null;
        this.drawnItems = null;
        this.selectedSector = null;
        this.containerId = containerId;
        this.onMarkerClick = null;
        this.onSelectionComplete = null;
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

        return this;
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

    renderMarkers(enterprises) {
        this.clearMarkers();

        enterprises.forEach(enterprise => {
            const icon = this.createMarkerIcon(enterprise);
            const marker = L.marker([enterprise.lat, enterprise.lng], { icon });
            
            marker.enterpriseData = enterprise;
            
            const popupContent = this.createPopupContent(enterprise);
            marker.bindPopup(popupContent);
            
            marker.on('click', () => {
                if (this.onMarkerClick) {
                    this.onMarkerClick(enterprise);
                }
            });

            marker.addTo(this.map);
            this.markers.push(marker);
        });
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

    updateMarkersVisibility(filteredEnterprises) {
        const filteredIds = new Set(filteredEnterprises.map(e => e.id));
        
        this.markers.forEach(marker => {
            const enterpriseId = marker.enterpriseData.id;
            if (filteredIds.has(enterpriseId)) {
                if (!this.map.hasLayer(marker)) {
                    marker.addTo(this.map);
                }
            } else {
                if (this.map.hasLayer(marker)) {
                    this.map.removeLayer(marker);
                }
            }
        });
    }

    highlightSector(sector) {
        this.selectedSector = sector;
        
        this.markers.forEach(marker => {
            const icon = marker.getElement();
            if (icon) {
                if (sector === null || marker.enterpriseData.sector === sector) {
                    icon.classList.add('marker-highlight');
                    icon.style.opacity = '1';
                } else {
                    icon.classList.remove('marker-highlight');
                    icon.style.opacity = '0.3';
                }
            }
        });

        if (sector) {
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
                    icon.classList.remove('marker-highlight');
                    icon.style.opacity = '1';
                }
            });
        }
    }

    clearSectorHighlight() {
        this.highlightSector(null);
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
