class FilterManager {
    constructor() {
        this.selectedSectors = new Set(['wafer', 'material', 'design', 'packaging', 'equipment']);
        this.selectedStatuses = new Set(['operational', 'construction']);
        this.selectedInvestmentRanges = new Set(['0-10', '10-30', '30-50', '50-100', '100+']);
        this.maxYear = null;
        this.onFilterChange = null;
    }

    init() {
        this.bindEvents();
        return this;
    }

    bindEvents() {
        document.querySelectorAll('#sector-filter input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const value = e.target.value;
                if (e.target.checked) {
                    this.selectedSectors.add(value);
                } else {
                    this.selectedSectors.delete(value);
                }
                this.notifyChange();
            });
        });

        document.querySelectorAll('#status-filter input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const value = e.target.value;
                if (e.target.checked) {
                    this.selectedStatuses.add(value);
                } else {
                    this.selectedStatuses.delete(value);
                }
                this.notifyChange();
            });
        });

        document.querySelectorAll('#investment-filter input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const value = e.target.value;
                if (e.target.checked) {
                    this.selectedInvestmentRanges.add(value);
                } else {
                    this.selectedInvestmentRanges.delete(value);
                }
                this.notifyChange();
            });
        });

        document.getElementById('reset-filters').addEventListener('click', () => {
            this.resetAllFilters();
        });
    }

    filter(enterprises) {
        return enterprises.filter(enterprise => {
            const sectorMatch = this.selectedSectors.has(enterprise.sector);
            const statusMatch = this.selectedStatuses.has(enterprise.status);
            const investmentRange = getInvestmentRange(enterprise.investment);
            const investmentMatch = this.selectedInvestmentRanges.has(investmentRange);
            const yearMatch = this.maxYear === null ? true : enterprise.year <= this.maxYear;

            return sectorMatch && statusMatch && investmentMatch && yearMatch;
        });
    }

    setMaxYear(year) {
        this.maxYear = year;
        this.notifyChange();
    }

    getMaxYear() {
        return this.maxYear;
    }

    resetAllFilters() {
        this.selectedSectors = new Set(['wafer', 'material', 'design', 'packaging', 'equipment']);
        this.selectedStatuses = new Set(['operational', 'construction']);
        this.selectedInvestmentRanges = new Set(['0-10', '10-30', '30-50', '50-100', '100+']);
        this.maxYear = null;

        document.querySelectorAll('#sector-filter input[type="checkbox"]').forEach(cb => cb.checked = true);
        document.querySelectorAll('#status-filter input[type="checkbox"]').forEach(cb => cb.checked = true);
        document.querySelectorAll('#investment-filter input[type="checkbox"]').forEach(cb => cb.checked = true);

        this.notifyChange();
    }

    setSectorFilter(sector) {
        if (sector === null) {
            this.selectedSectors = new Set(['wafer', 'material', 'design', 'packaging', 'equipment']);
            document.querySelectorAll('#sector-filter input[type="checkbox"]').forEach(cb => cb.checked = true);
        } else {
            this.selectedSectors = new Set([sector]);
            document.querySelectorAll('#sector-filter input[type="checkbox"]').forEach(cb => {
                cb.checked = (cb.value === sector);
            });
        }
        this.notifyChange();
    }

    notifyChange() {
        if (this.onFilterChange) {
            this.onFilterChange();
        }
    }

    getSelectedSectors() {
        return Array.from(this.selectedSectors);
    }

    getSelectedStatuses() {
        return Array.from(this.selectedStatuses);
    }

    getSelectedInvestmentRanges() {
        return Array.from(this.selectedInvestmentRanges);
    }
}
