import { filterEnterprisesByYear, calculateStatistics } from '../utils/helpers.js';

export class TimelineManager {
  constructor(options = {}) {
    this.yearRange = options.yearRange || { min: 2018, max: 2026 };
    this.currentYear = this.yearRange.max;
    this.playing = false;
    this.intervalId = null;
    this.allEnterprises = options.allEnterprises || [];
    this.onYearChange = options.onYearChange || null;
    this.speed = 1000;
  }

  init() {
    this._initSlider();
    this._initTicks();
    this._bindControls();
    this._updateDisplay();
    this._updateStats();
    return this;
  }

  _initSlider() {
    const slider = document.getElementById('timeline-slider');
    slider.min = this.yearRange.min;
    slider.max = this.yearRange.max;
    slider.value = this.yearRange.max;
  }

  _initTicks() {
    const ticksContainer = document.getElementById('timeline-ticks');
    let ticksHtml = '';
    for (let y = this.yearRange.min; y <= this.yearRange.max; y++) {
      ticksHtml += `<span>${y}</span>`;
    }
    ticksContainer.innerHTML = ticksHtml;
  }

  _bindControls() {
    document.getElementById('timeline-slider').addEventListener('input', (e) => {
      if (this.playing) {
        this.pause();
      }
      this.setYear(parseInt(e.target.value));
    });

    document.getElementById('play-timeline').addEventListener('click', () => {
      this.play();
    });

    document.getElementById('pause-timeline').addEventListener('click', () => {
      this.pause();
    });

    document.getElementById('reset-timeline').addEventListener('click', () => {
      this.reset();
    });

    document.getElementById('timeline-speed').addEventListener('change', () => {
      if (this.playing) {
        this.pause();
        this.play();
      }
    });
  }

  play() {
    this.playing = true;
    document.getElementById('play-timeline').style.display = 'none';
    document.getElementById('pause-timeline').style.display = 'flex';

    if (this.currentYear >= this.yearRange.max) {
      this.setYear(this.yearRange.min - 1);
    }

    this.speed = parseInt(document.getElementById('timeline-speed').value);
    this.intervalId = setInterval(() => {
      if (this.currentYear < this.yearRange.max) {
        this.setYear(this.currentYear + 1);
      } else {
        this.pause();
      }
    }, this.speed);
  }

  pause() {
    this.playing = false;
    document.getElementById('play-timeline').style.display = 'flex';
    document.getElementById('pause-timeline').style.display = 'none';
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  reset() {
    this.pause();
    this.setYear(this.yearRange.min);
  }

  setYear(year) {
    this.currentYear = Math.max(this.yearRange.min, Math.min(this.yearRange.max, year));
    document.getElementById('timeline-slider').value = this.currentYear;
    this._updateDisplay();
    this._updateStats();

    if (this.onYearChange) {
      this.onYearChange(this.currentYear);
    }
  }

  _updateDisplay() {
    document.getElementById('timeline-current-year').textContent = this.currentYear;

    const subEl = document.getElementById('timeline-year-sub');
    if (this.currentYear >= this.yearRange.max) {
      subEl.textContent = '截至当前';
    } else {
      subEl.textContent = '累计至' + this.currentYear + '年';
    }
  }

  _updateStats() {
    const yearEnterprises = filterEnterprisesByYear(this.allEnterprises, this.currentYear);
    const stats = calculateStatistics(yearEnterprises);

    const prevYearEnterprises =
      this.currentYear > this.yearRange.min
        ? filterEnterprisesByYear(this.allEnterprises, this.currentYear - 1)
        : [];
    const newCount = yearEnterprises.length - prevYearEnterprises.length;

    document.getElementById('timeline-enterprise-count').textContent = stats.totalEnterprises;
    document.getElementById('timeline-investment-count').textContent = stats.totalInvestment;
    document.getElementById('timeline-new-count').textContent = '+' + newCount;
  }

  updateEnterprises(enterprises) {
    this.allEnterprises = enterprises;
    this._updateStats();
  }

  setYearRange(range) {
    this.yearRange = range;
    this._initSlider();
    this._initTicks();
    this.setYear(range.max);
  }
}
