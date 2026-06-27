/**
 * 电影分析系统 - Chart.js 图表模块
 */

const ChartConfig = {
    defaults: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#999',
                    font: { size: 12 },
                    padding: 15,
                    usePointStyle: true,
                }
            }
        }
    },
    gridColor: 'rgba(255,255,255,0.05)',
    tickColor: '#999',
};

let chartInstances = [];

/**
 * 销毁所有已存在的图表实例
 */
function destroyAllCharts() {
    chartInstances.forEach(c => c.destroy());
    chartInstances = [];
}

/**
 * 渲染所有仪表盘图表
 */
function renderDashboardCharts(stats) {
    destroyAllCharts();

    renderGenrePie(stats.genreDistribution);
    renderRatingBar(stats.ratingDistribution);
    renderYearTrend(stats.yearDistribution);
    renderBoxOfficeBar(stats.topBoxOffice);
    renderDurationPie(stats.durationDistribution);
    renderCountryChart(stats.countryDistribution);
}

// 1. 类型分布圆环图
function renderGenrePie(data) {
    const ctx = document.getElementById('chartGenre').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.map(d => d.name),
            datasets: [{
                data: data.map(d => d.count),
                backgroundColor: [
                    '#e50914', '#f5c518', '#54b9ff', '#46d369',
                    '#ff7b25', '#a855f7', '#f97316', '#06b6d4',
                    '#ec4899', '#14b8a6'
                ],
                borderColor: '#1f1f1f',
                borderWidth: 3,
            }]
        },
        options: {
            ...ChartConfig.defaults,
            plugins: {
                ...ChartConfig.defaults.plugins,
                tooltip: {
                    callbacks: {
                        label: ctx => {
                            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                            const pct = ((ctx.parsed / total) * 100).toFixed(1);
                            return ` ${ctx.label}: ${ctx.parsed}部 (${pct}%)`;
                        }
                    }
                }
            }
        }
    });
    chartInstances.push(chart);
}

// 2. 评分分布柱状图
function renderRatingBar(data) {
    const ctx = document.getElementById('chartRating').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.range),
            datasets: [{
                label: '电影数量',
                data: data.map(d => d.count),
                backgroundColor: data.map((_, i) => {
                    const colors = ['#46d369', '#54b9ff', '#f5c518', '#ff7b25', '#e50914', '#a855f7'];
                    return colors[i] || '#666';
                }),
                borderRadius: 6,
                borderSkipped: false,
            }]
        },
        options: {
            ...ChartConfig.defaults,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: ChartConfig.tickColor, stepSize: 1 },
                    grid: { color: ChartConfig.gridColor }
                },
                x: {
                    ticks: { color: ChartConfig.tickColor },
                    grid: { display: false }
                }
            }
        }
    });
    chartInstances.push(chart);
}

// 3. 年代趋势折线图
function renderYearTrend(data) {
    const ctx = document.getElementById('chartYear').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => d.decade),
            datasets: [
                {
                    label: '电影数量',
                    data: data.map(d => d.count),
                    borderColor: '#e50914',
                    backgroundColor: 'rgba(229, 9, 20, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#e50914',
                    yAxisID: 'y',
                },
                {
                    label: '平均评分',
                    data: data.map(d => d.avgRating),
                    borderColor: '#f5c518',
                    backgroundColor: 'rgba(245, 197, 24, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#f5c518',
                    yAxisID: 'y1',
                }
            ]
        },
        options: {
            ...ChartConfig.defaults,
            scales: {
                y: {
                    type: 'linear',
                    position: 'left',
                    ticks: { color: '#e50914' },
                    grid: { color: ChartConfig.gridColor },
                    title: { display: true, text: '数量', color: '#e50914' }
                },
                y1: {
                    type: 'linear',
                    position: 'right',
                    min: 7,
                    max: 10,
                    ticks: { color: '#f5c518' },
                    grid: { display: false },
                    title: { display: true, text: '评分', color: '#f5c518' }
                },
                x: {
                    ticks: { color: ChartConfig.tickColor },
                    grid: { display: false }
                }
            }
        }
    });
    chartInstances.push(chart);
}

// 4. 票房 Top10 横向柱状图
function renderBoxOfficeBar(data) {
    const ctx = document.getElementById('chartBoxOffice').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.title),
            datasets: [{
                label: '票房 (亿美元)',
                data: data.map(d => (d.boxOffice / 100000000).toFixed(1)),
                backgroundColor: data.map((_, i) => {
                    const alpha = 0.4 + (i / data.length) * 0.6;
                    return `rgba(245, 197, 24, ${alpha})`;
                }),
                borderRadius: 5,
            }]
        },
        options: {
            ...ChartConfig.defaults,
            indexAxis: 'y',
            scales: {
                x: {
                    ticks: { color: ChartConfig.tickColor },
                    grid: { color: ChartConfig.gridColor }
                },
                y: {
                    ticks: { color: ChartConfig.tickColor, font: { size: 11 } },
                    grid: { display: false }
                }
            },
            plugins: {
                ...ChartConfig.defaults.plugins,
                legend: { display: false }
            }
        }
    });
    chartInstances.push(chart);
}

// 5. 片长分布饼图
function renderDurationPie(data) {
    const ctx = document.getElementById('chartDuration').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: data.map(d => d.range),
            datasets: [{
                data: data.map(d => d.count),
                backgroundColor: ['#54b9ff', '#46d369', '#f5c518', '#ff7b25', '#e50914'],
                borderColor: '#1f1f1f',
                borderWidth: 3,
            }]
        },
        options: {
            ...ChartConfig.defaults,
            plugins: {
                ...ChartConfig.defaults.plugins,
                tooltip: {
                    callbacks: {
                        label: ctx => {
                            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                            const pct = ((ctx.parsed / total) * 100).toFixed(1);
                            return ` ${ctx.label}: ${ctx.parsed}部 (${pct}%)`;
                        }
                    }
                }
            }
        }
    });
    chartInstances.push(chart);
}

// 6. 国家分布横向柱状图
function renderCountryChart(data) {
    const ctx = document.getElementById('chartCountry').getContext('2d');
    const chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.name),
            datasets: [{
                label: '电影数量',
                data: data.map(d => d.count),
                backgroundColor: [
                    '#e50914', '#54b9ff', '#46d369', '#f5c518',
                    '#ff7b25', '#a855f7', '#ec4899', '#06b6d4'
                ],
                borderRadius: 6,
                borderSkipped: false,
            }]
        },
        options: {
            ...ChartConfig.defaults,
            plugins: {
                ...ChartConfig.defaults.plugins,
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: ChartConfig.tickColor, stepSize: 1 },
                    grid: { color: ChartConfig.gridColor }
                },
                x: {
                    ticks: { color: ChartConfig.tickColor },
                    grid: { display: false }
                }
            }
        }
    });
    chartInstances.push(chart);
}
