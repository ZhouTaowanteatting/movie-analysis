/**
 * 电影分析系统 - 仪表盘交互逻辑
 */

const API_BASE = '/api';

// ========== 工具函数 ==========

function $(sel) { return document.querySelector(sel); }
function $$(sel) { return document.querySelectorAll(sel); }

function formatBoxOffice(amount) {
    if (amount >= 100000000) {
        return (amount / 100000000).toFixed(1) + ' 亿';
    }
    return (amount / 10000).toFixed(0) + ' 万';
}

function ratingClass(rating) {
    if (rating >= 9.0) return 'rating-high';
    if (rating >= 8.0) return 'rating-mid';
    return 'rating-low';
}

async function fetchJSON(url) {
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return data;
    } catch (err) {
        console.error(`请求失败: ${url}`, err);
        showToast(`数据加载失败: ${err.message}`);
        return null;
    }
}

function showToast(msg) {
    const existing = $('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 2500);
}

// ========== 页面初始化 ==========

async function initApp() {
    await loadStats();
    await loadFilters();
    await loadMovieList();
    await loadRecommend('popular');
}

// ========== 统计数据 ==========

async function loadStats() {
    const res = await fetchJSON(`${API_BASE}/stats`);
    if (!res || !res.success) return;

    const stats = res.data;
    const basic = stats.basic;

    // 更新统计卡片
    $('#totalMovies').textContent = basic.totalMovies;
    $('#avgRating').textContent = basic.averageRating;
    $('#topMovie').textContent = basic.topRatedMovie;
    $('#topBox').textContent = formatBoxOffice(basic.topBoxRevenue);
    $('#yearRange').textContent = basic.yearRange;
    $('#avgDuration').textContent = basic.averageDuration + 'min';

    // 渲染图表
    renderDashboardCharts(stats);
}

// ========== 筛选器 ==========

async function loadFilters() {
    const res = await fetchJSON(`${API_BASE}/filters`);
    if (!res || !res.success) return;

    const data = res.data;
    const genreSelect = $('#filterGenre');
    const countrySelect = $('#filterCountry');

    data.genres.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g;
        opt.textContent = g;
        genreSelect.appendChild(opt);
    });

    data.countries.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        countrySelect.appendChild(opt);
    });
}

// ========== 电影列表 ==========

async function loadMovieList(params = {}) {
    const query = new URLSearchParams(params).toString();
    const url = `${API_BASE}/movies${query ? '?' + query : ''}`;
    const res = await fetchJSON(url);
    if (!res || !res.success) return;

    $('#resultCount').textContent = `共 ${res.total} 部`;
    renderMovieTable(res.data);
}

function renderMovieTable(movies) {
    const tbody = $('#movieTableBody');
    tbody.innerHTML = '';

    movies.forEach((m, i) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${i + 1}</td>
            <td>
                <a class="movie-link" onclick="showMovieDetail(${m.id})">${m.title}</a>
            </td>
            <td>${m.director}</td>
            <td>${m.year}</td>
            <td><span class="rating-badge ${ratingClass(m.rating)}">${m.rating}</span></td>
            <td><span class="genre-tag">${m.genre}</span></td>
            <td>${m.country}</td>
            <td>${formatBoxOffice(m.boxOffice)}</td>
        `;
        tbody.appendChild(row);
    });
}

// ========== 搜索 ==========

$('#searchBtn').addEventListener('click', () => {
    const params = {};
    const q = $('#searchInput').value.trim();
    const genre = $('#filterGenre').value;
    const sort = $('#filterSort').value;

    if (q) params.q = q;
    if (genre) params.genre = genre;
    if (sort) params.sort = sort;

    loadMovieList(params);
});

$('#searchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') $('#searchBtn').click();
});

// ========== 推荐 ==========

async function loadRecommend(mode) {
    const res = await fetchJSON(`${API_BASE}/recommend?mode=${mode}&limit=6`);
    if (!res || !res.success) return;

    // 更新推荐模式按钮状态
    $$('.tab-btn').forEach(btn => btn.classList.remove('active'));
    $(`.tab-btn[data-mode="${mode}"]`)?.classList.add('active');

    renderRecommendCards(res.data);
}

function renderRecommendCards(movies) {
    const grid = $('#recommendGrid');
    grid.innerHTML = '';

    movies.forEach(m => {
        const card = document.createElement('div');
        card.className = 'recommend-card';
        card.onclick = () => showMovieDetail(m.id || m.title);
        // 尝试通过 title 查找 movie
        card.setAttribute('data-title', m.title);

        card.innerHTML = `
            <div class="movie-title">${m.title}</div>
            <div class="movie-meta">${m.year || ''} · ${m.genre || ''}</div>
            <div class="movie-summary">${m.summary || ''}</div>
            <span class="movie-score">⭐ ${m.rating || '?'}</span>
            ${m.popularityScore ? `<span style="margin-left:8px;color:#999;font-size:12px;">热度 ${m.popularityScore}</span>` : ''}
        `;
        grid.appendChild(card);
    });

    // 为推荐卡片绑定详情查询（通过 title）
    $$('#recommendGrid .recommend-card').forEach(card => {
        card.addEventListener('click', async () => {
            const title = card.getAttribute('data-title');
            if (title) {
                const res = await fetchJSON(`${API_BASE}/movies?q=${encodeURIComponent(title)}`);
                if (res && res.success && res.data.length > 0) {
                    showMovieDetail(res.data[0].id);
                }
            }
        });
    });
}

// Tab 切换
$$('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode');
        loadRecommend(mode);
    });
});

// ========== 电影详情弹窗 ==========

async function showMovieDetail(movieId) {
    const res = await fetchJSON(`${API_BASE}/movies/${movieId}`);
    if (!res || !res.success) {
        showToast('电影详情获取失败');
        return;
    }

    const m = res.data;
    const recs = res.recommendations || [];

    // 构建弹窗内容
    $('#modalTitle').textContent = m.title;
    $('#modalBody').innerHTML = `
        <div class="modal-info">
            <div class="modal-info-item">
                <div class="label">评分</div>
                <div class="value">⭐ ${m.rating}</div>
            </div>
            <div class="modal-info-item">
                <div class="label">年份</div>
                <div class="value">${m.year}</div>
            </div>
            <div class="modal-info-item">
                <div class="label">片长</div>
                <div class="value">${m.duration}分钟</div>
            </div>
            <div class="modal-info-item">
                <div class="label">票房</div>
                <div class="value">${formatBoxOffice(m.boxOffice)}</div>
            </div>
            <div class="modal-info-item">
                <div class="label">类型</div>
                <div class="value"><span class="genre-tag">${m.genre}</span></div>
            </div>
            <div class="modal-info-item">
                <div class="label">国家</div>
                <div class="value">${m.country}</div>
            </div>
        </div>

        <div class="modal-section-title">🎬 导演：${m.director}</div>
        <div class="modal-section-title" style="font-size:13px;font-weight:normal;">👥 主演：${m.actors.join('、')}</div>

        <div class="modal-summary">
            <strong>📖 剧情简介</strong><br>
            ${m.summary}
        </div>

        <div class="modal-section-title">🎯 相似推荐</div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;">
            ${recs.map(r => `
                <div style="flex:1;min-width:140px;background:var(--bg-dark);padding:12px;border-radius:8px;font-size:13px;cursor:pointer;transition:border-color 0.3s;border:1px solid var(--border);"
                     onmouseover="this.style.borderColor='var(--primary)'"
                     onmouseout="this.style.borderColor='var(--border)'"
                     onclick="showMovieDetailByTitle('${r.title}')">
                    <strong>${r.title}</strong><br>
                    <span style="color:var(--text-muted);">${r.genre} · ⭐${r.rating}</span><br>
                    <span style="color:var(--accent-blue);font-size:11px;">相似度: ${Math.round(r.similarity * 100)}%</span>
                </div>
            `).join('')}
        </div>
    `;

    $('#modalOverlay').classList.add('active');
}

async function showMovieDetailByTitle(title) {
    const res = await fetchJSON(`${API_BASE}/movies?q=${encodeURIComponent(title)}`);
    if (res && res.success && res.data.length > 0) {
        showMovieDetail(res.data[0].id);
    }
}

$('#modalClose').addEventListener('click', () => {
    $('#modalOverlay').classList.remove('active');
});

$('#modalOverlay').addEventListener('click', (e) => {
    if (e.target === $('#modalOverlay')) {
        $('#modalOverlay').classList.remove('active');
    }
});

// ESC 关闭弹窗
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        $('#modalOverlay').classList.remove('active');
    }
});

// ========== Nav 切换 ==========

$$('.nav-links a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        $$('.nav-links a').forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        const section = link.getAttribute('data-section');
        $$('.page-section').forEach(s => s.style.display = 'none');
        $(`#section-${section}`).style.display = 'block';

        if (section === 'dashboard') loadStats();
        if (section === 'movies') loadMovieList();
        if (section === 'recommend') loadRecommend('popular');
    });
});

// ========== 启动应用 ==========
document.addEventListener('DOMContentLoaded', initApp);
