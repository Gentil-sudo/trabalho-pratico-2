const CORES = [
    '#dc3545', '#e85d6a', '#f4858f',
    '#2563eb', '#7c3aed', '#059669',
    '#d97706', '#db2777', '#0891b2',
    '#65a30d'
];

const CHART_DEFAULTS = {
    plugins: {
        legend: {
            labels: { color: '#d1d5db', font: { size: 12 } }
        },
        tooltip: {
            backgroundColor: '#161b22',
            titleColor: '#fff',
            bodyColor: '#d1d5db',
            borderColor: '#2d3748',
            borderWidth: 1
        }
    },
    scales: {
        x: {
            ticks: { color: '#9ca3af' },
            grid: { color: '#2d374860' }
        },
        y: {
            ticks: { color: '#9ca3af' },
            grid: { color: '#2d374860' }
        }
    }
};

async function tentarFetch(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
}

async function carregarDados() {
    try {
        const arr = await tentarFetch('http://localhost:3000/filmes');
        if (Array.isArray(arr) && arr.length > 0) return arr;
    } catch {}

    try {
        const obj = await tentarFetch('../filmes.json');
        if (obj.filmes && Array.isArray(obj.filmes)) return obj.filmes;
        if (Array.isArray(obj)) return obj;
    } catch {}

  
    try {
        const obj = await tentarFetch('filmes.json');
        if (obj.filmes && Array.isArray(obj.filmes)) return obj.filmes;
        if (Array.isArray(obj)) return obj;
    } catch {}

    return null;
}

function contarPorCampo(filmes, campo) {
    const mapa = {};
    filmes.forEach(f => {
        const val = f[campo] || 'Desconhecido';
        mapa[val] = (mapa[val] || 0) + 1;
    });
    return mapa;
}

function mediaPorCampo(filmes, chave, valor) {
    const grupos = {};
    filmes.forEach(f => {
        const k = f[chave] || 'N/A';
        if (!grupos[k]) grupos[k] = [];
        if (f[valor] !== undefined) grupos[k].push(Number(f[valor]));
    });
    const resultado = {};
    Object.keys(grupos).forEach(k => {
        const arr = grupos[k];
        resultado[k] = arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    });
    return resultado;
}

function rankBadgeClass(i) {
    if (i === 0) return 'gold';
    if (i === 1) return 'silver';
    if (i === 2) return 'bronze';
    return '';
}

function renderDashboard(filmes) {
    const container = document.getElementById('dashboardContent');

    const totalFilmes = filmes.length;
    const comNota = filmes.filter(f => f.nota);
    const notaMedia = comNota.length
        ? comNota.reduce((a, b) => a + Number(b.nota), 0) / comNota.length
        : 0;
    const generos = new Set(filmes.map(f => f.genero).filter(Boolean));
    const anos = new Set(filmes.map(f => f.ano).filter(Boolean));

    const porGenero = contarPorCampo(filmes, 'genero');
    const porAno = contarPorCampo(filmes, 'ano');
    const mediaNota = mediaPorCampo(filmes, 'genero', 'nota');

    const topFilmes = [...filmes]
        .filter(f => f.nota)
        .sort((a, b) => Number(b.nota) - Number(a.nota))
        .slice(0, 5);

    container.innerHTML = `
        <div class="row g-3 mb-5">
            <div class="col-6 col-lg-3">
                <div class="stat-card">
                    <div class="stat-value">${totalFilmes}</div>
                    <div class="stat-label">Filmes cadastrados</div>
                    <div class="stat-icon">🎬</div>
                </div>
            </div>
            <div class="col-6 col-lg-3">
                <div class="stat-card">
                    <div class="stat-value">${notaMedia.toFixed(1)}</div>
                    <div class="stat-label">Nota média</div>
                    <div class="stat-icon">⭐</div>
                </div>
            </div>
            <div class="col-6 col-lg-3">
                <div class="stat-card">
                    <div class="stat-value">${generos.size}</div>
                    <div class="stat-label">Gêneros únicos</div>
                    <div class="stat-icon">🎭</div>
                </div>
            </div>
            <div class="col-6 col-lg-3">
                <div class="stat-card">
                    <div class="stat-value">${anos.size}</div>
                    <div class="stat-label">Anos diferentes</div>
                    <div class="stat-icon">📅</div>
                </div>
            </div>
        </div>

        <p class="section-title">Análise por Gênero</p>
        <div class="row g-4 mb-5">
            <div class="col-lg-5">
                <div class="chart-card">
                    <h5>Distribuição por Gênero</h5>
                    <p class="chart-subtitle">Percentual de filmes por categoria</p>
                    <div class="chart-wrapper" style="height:280px;">
                        <canvas id="pizzaGenero"></canvas>
                    </div>
                </div>
            </div>
            <div class="col-lg-7">
                <div class="chart-card">
                    <h5>Nota Média por Gênero</h5>
                    <p class="chart-subtitle">Avaliação média dos filmes em cada categoria</p>
                    <div class="chart-wrapper" style="height:280px;">
                        <canvas id="barrasNota"></canvas>
                    </div>
                </div>
            </div>
        </div>

        <p class="section-title">Análise por Ano</p>
        <div class="row g-4 mb-5">
            <div class="col-12">
                <div class="chart-card">
                    <h5>Filmes por Ano de Lançamento</h5>
                    <p class="chart-subtitle">Quantidade de filmes cadastrados por ano</p>
                    <div class="chart-wrapper" style="height:240px;">
                        <canvas id="barrasAno"></canvas>
                    </div>
                </div>
            </div>
        </div>

        <p class="section-title">Top Filmes</p>
        <div class="row g-4 mb-5">
            <div class="col-lg-6">
                <div class="chart-card">
                    <h5>🏆 Melhores Avaliados</h5>
                    <p class="chart-subtitle">Top 5 filmes com maior nota</p>
                    <div id="topFilmesLista"></div>
                </div>
            </div>
            <div class="col-lg-6">
                <div class="chart-card">
                    <h5>Comparativo de Notas</h5>
                    <p class="chart-subtitle">Top 5 filmes — visualização em barras horizontais</p>
                    <div class="chart-wrapper" style="height:240px;">
                        <canvas id="barrasTop"></canvas>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('topFilmesLista').innerHTML = topFilmes.map((f, i) => `
        <div class="top-filme-item">
            <div class="rank-badge ${rankBadgeClass(i)}">#${i + 1}</div>
            <div class="top-filme-info">
                <div class="title">${f.nome}</div>
                <div class="meta">${f.genero || ''} · ${f.ano || ''}</div>
            </div>
            <div class="nota-bar-bg">
                <div class="nota-bar-fill" style="width:${Math.min((Number(f.nota) / 10) * 100, 100)}%"></div>
            </div>
            <div class="nota-value">${Number(f.nota).toFixed(1)}</div>
        </div>
    `).join('');

    new Chart(document.getElementById('pizzaGenero'), {
        type: 'doughnut',
        data: {
            labels: Object.keys(porGenero),
            datasets: [{
                data: Object.values(porGenero),
                backgroundColor: CORES.slice(0, Object.keys(porGenero).length),
                borderColor: '#161b22',
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                ...CHART_DEFAULTS.plugins,
                legend: {
                    position: 'bottom',
                    labels: { color: '#d1d5db', font: { size: 11 }, padding: 12 }
                }
            }
        }
    });

    const generosOrdenados = Object.keys(mediaNota).sort((a, b) => mediaNota[b] - mediaNota[a]);
    new Chart(document.getElementById('barrasNota'), {
        type: 'bar',
        data: {
            labels: generosOrdenados,
            datasets: [{
                label: 'Nota Média',
                data: generosOrdenados.map(g => Number(mediaNota[g].toFixed(2))),
                backgroundColor: generosOrdenados.map((_, i) => CORES[i % CORES.length] + 'cc'),
                borderColor: generosOrdenados.map((_, i) => CORES[i % CORES.length]),
                borderWidth: 2,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            ...CHART_DEFAULTS,
            scales: {
                x: { ticks: { color: '#9ca3af' }, grid: { color: '#2d374840' } },
                y: {
                    ticks: { color: '#9ca3af' },
                    grid: { color: '#2d374840' },
                    min: 0,
                    max: 10,
                    title: { display: true, text: 'Nota (0–10)', color: '#9ca3af' }
                }
            }
        }
    });

    const anosOrdenados = Object.keys(porAno).sort();
    new Chart(document.getElementById('barrasAno'), {
        type: 'bar',
        data: {
            labels: anosOrdenados,
            datasets: [{
                label: 'Quantidade de filmes',
                data: anosOrdenados.map(a => porAno[a]),
                backgroundColor: '#dc354588',
                borderColor: '#dc3545',
                borderWidth: 2,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            ...CHART_DEFAULTS,
            scales: {
                x: { ticks: { color: '#9ca3af' }, grid: { color: '#2d374840' } },
                y: {
                    ticks: { color: '#9ca3af', stepSize: 1 },
                    grid: { color: '#2d374840' },
                    min: 0
                }
            }
        }
    });

    new Chart(document.getElementById('barrasTop'), {
        type: 'bar',
        data: {
            labels: topFilmes.map(f => f.nome.length > 20 ? f.nome.substring(0, 20) + '…' : f.nome),
            datasets: [{
                label: 'Nota',
                data: topFilmes.map(f => Number(f.nota)),
                backgroundColor: ['#f59e0b', '#9ca3af', '#cd7f32', '#dc3545', '#2563eb'],
                borderColor: ['#f59e0b', '#9ca3af', '#cd7f32', '#dc3545', '#2563eb'],
                borderWidth: 2,
                borderRadius: 6
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            ...CHART_DEFAULTS,
            scales: {
                x: {
                    ticks: { color: '#9ca3af' },
                    grid: { color: '#2d374840' },
                    min: 0,
                    max: 10
                },
                y: { ticks: { color: '#d1d5db', font: { size: 11 } }, grid: { display: false } }
            },
            plugins: {
                ...CHART_DEFAULTS.plugins,
                legend: { display: false }
            }
        }
    });
}

async function renderErro() {
    let diagMsg = '';
    try {
        const r = await fetch('http://localhost:3000/filmes');
        const dados = await r.json();
        if (Array.isArray(dados) && dados.length === 0) {
            diagMsg = `<p>✅ JSON Server responde, mas <code>/filmes</code> está vazio. Verifique se o <code>filmes.json</code> tem dados.</p>`;
        } else if (!Array.isArray(dados)) {
            diagMsg = `<p>⚠️ JSON Server responde mas o formato é inesperado. Verifique se o arquivo tem a chave <code>"filmes": [...]</code>.</p>`;
        }
    } catch {
        diagMsg = `<p>❌ JSON Server não responde. Rode no terminal: <code>npx json-server --watch filmes.json --port 3000</code></p>`;
    }

    document.getElementById('dashboardContent').innerHTML = `
        <div class="error-msg">
            <h5>⚠️ Não foi possível carregar os dados</h5>
            ${diagMsg}
            <hr style="border-color:#dc354540; margin:12px 0">
            <p class="mb-1" style="font-size:.85rem; color:#9ca3af;">Comando correto para seu projeto:</p>
            <p class="mb-0"><code>npx json-server --watch ../filmes.json --port 3000</code></p>
        </div>
    `;
}

(async () => {
    const filmes = await carregarDados();
    if (!filmes || filmes.length === 0) {
        await renderErro();
    } else {
        renderDashboard(filmes);
    }
})();