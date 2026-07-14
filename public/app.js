// ---- 데이터 관리 (API 연동) ----
let servers = [];
let selectedId = null;

async function loadServers() {
    const res = await fetch('/api/servers');
    servers = await res.json();
    renderList(searchInput.value);
    renderDetail();
}

async function createServer(data) {
    const res = await fetch('/api/servers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return res.json();
}

async function updateServer(id, data) {
    const res = await fetch(`/api/servers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return res.json();
}

async function removeServer(id) {
    await fetch(`/api/servers/${id}`, { method: 'DELETE' });
}

// ---- DOM 참조 ----
const serverListEl = document.getElementById('server-list');
const serverDetailEl = document.getElementById('server-detail');
const searchInput = document.getElementById('search-input');
const modalOverlay = document.getElementById('modal-overlay');
const serverForm = document.getElementById('server-form');
const servicesContainer = document.getElementById('services-container');
const btnAddServer = document.getElementById('btn-add-server');
const btnAddService = document.getElementById('btn-add-service');
const btnCancel = document.getElementById('btn-cancel');
const modalTitle = document.getElementById('modal-title');

// ---- 서버 목록 렌더링 ----
function renderList(filter = '') {
    const filtered = servers.filter(s => {
        const term = filter.toLowerCase();
        if (!term) return true;
        return s.name.toLowerCase().includes(term)
            || s.ip.toLowerCase().includes(term)
            || s.services.some(svc => svc.name.toLowerCase().includes(term));
    });

    serverListEl.innerHTML = filtered.map(s => `
        <li data-id="${s.id}" class="${s.id === selectedId ? 'selected' : ''}">
            <span class="col-name">${escapeHtml(s.name)}</span>
            <span class="col-ip">${escapeHtml(s.ip)}</span>
            <span class="col-model">${escapeHtml(s.model || '-')}</span>
            <span class="col-services">
                ${s.services.map(svc => `<span class="service-tag">${escapeHtml(svc.name)}:${escapeHtml(svc.port)}</span>`).join('')}
            </span>
            <span class="col-status"><span class="status-dot${s.active === false ? ' inactive' : ''}"></span></span>
        </li>
    `).join('');

    serverListEl.querySelectorAll('li').forEach(li => {
        li.addEventListener('click', () => {
            selectedId = li.dataset.id;
            renderList(searchInput.value);
            renderDetail();
        });
    });
}

// ---- 서버 상세 렌더링 ----
function renderDetail() {
    const server = servers.find(s => s.id === selectedId);
    if (!server) {
        serverDetailEl.innerHTML = '<div class="empty-state"><p>좌측 목록에서 서버를 선택하세요</p></div>';
        return;
    }

    serverDetailEl.innerHTML = `
        <div class="detail-header">
            <h2>${escapeHtml(server.name)}</h2>
            <div class="detail-header-actions">
                <button class="btn btn-small" onclick="openEditModal('${server.id}')">수정</button>
                <button class="btn btn-small btn-danger" onclick="deleteServer('${server.id}')">삭제</button>
            </div>
        </div>
        <div class="detail-section">
            <h3>기본 정보</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <label>IP 주소</label>
                    <span>${escapeHtml(server.ip)}</span>
                </div>
                <div class="detail-item">
                    <label>설치 위치</label>
                    <span>${escapeHtml(server.location || '-')}</span>
                </div>
                <div class="detail-item">
                    <label>서버 모델</label>
                    <span>${escapeHtml(server.model || '-')}</span>
                </div>
                <div class="detail-item">
                    <label>OS</label>
                    <span>${escapeHtml(server.os || '-')}</span>
                </div>
            </div>
        </div>
        <div class="detail-section">
            <h3>사양</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <label>CPU</label>
                    <span>${escapeHtml(server.cpu || '-')}</span>
                </div>
                <div class="detail-item">
                    <label>메모리</label>
                    <span>${escapeHtml(server.memory || '-')}</span>
                </div>
                <div class="detail-item">
                    <label>디스크</label>
                    <span>${escapeHtml(server.disk || '-')}</span>
                </div>
            </div>
        </div>
        <div class="detail-section">
            <h3>서비스 (${server.services.length})</h3>
            <div class="detail-services">
                ${server.services.length === 0 ? '<p style="color:var(--text-muted);font-size:13px;">등록된 서비스 없음</p>' :
                server.services.map(svc => `
                    <div class="detail-service-card">
                        <div class="svc-name">${escapeHtml(svc.name)}</div>
                        <div class="svc-meta">
                            <span>포트: ${escapeHtml(svc.port)}</span>
                            <span>언어: ${escapeHtml(svc.lang || '-')}</span>
                            <span>설치위치: ${escapeHtml(svc.location || '-')}</span>
                            <span>관리자: ${escapeHtml(svc.manager || '-')}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        ${server.note ? `
        <div class="detail-section">
            <h3>비고</h3>
            <p style="font-size:13px;white-space:pre-wrap;">${escapeHtml(server.note)}</p>
        </div>
        ` : ''}
    `;
}

// ---- 모달 제어 ----
function openAddModal() {
    modalTitle.textContent = '서버 추가';
    serverForm.reset();
    document.getElementById('form-id').value = '';
    servicesContainer.innerHTML = '';
    addServiceEntry();
    modalOverlay.classList.add('active');
}

function openEditModal(id) {
    const server = servers.find(s => s.id === id);
    if (!server) return;

    modalTitle.textContent = '서버 수정';
    document.getElementById('form-id').value = server.id;
    document.getElementById('form-name').value = server.name;
    document.getElementById('form-ip').value = server.ip;
    document.getElementById('form-location').value = server.location || '';
    document.getElementById('form-model').value = server.model || '';
    document.getElementById('form-cpu').value = server.cpu || '';
    document.getElementById('form-memory').value = server.memory || '';
    document.getElementById('form-disk').value = server.disk || '';
    document.getElementById('form-os').value = server.os || '';
    document.getElementById('form-note').value = server.note || '';

    servicesContainer.innerHTML = '';
    if (server.services.length === 0) {
        addServiceEntry();
    } else {
        server.services.forEach(svc => addServiceEntry(svc));
    }

    modalOverlay.classList.add('active');
}

function closeModal() {
    modalOverlay.classList.remove('active');
}

// ---- 서비스 입력 행 추가 ----
function addServiceEntry(data = {}) {
    const div = document.createElement('div');
    div.className = 'service-entry';
    div.innerHTML = `
        <div class="form-group">
            <label>서비스명</label>
            <input type="text" class="svc-name-input" value="${escapeHtml(data.name || '')}">
        </div>
        <div class="form-group">
            <label>포트</label>
            <input type="text" class="svc-port-input" value="${escapeHtml(data.port || '')}">
        </div>
        <div class="form-group">
            <label>개발언어</label>
            <input type="text" class="svc-lang-input" value="${escapeHtml(data.lang || '')}">
        </div>
        <div class="form-group">
            <label>설치위치</label>
            <input type="text" class="svc-location-input" value="${escapeHtml(data.location || '')}">
        </div>
        <div class="form-group">
            <label>관리자</label>
            <input type="text" class="svc-manager-input" value="${escapeHtml(data.manager || '')}">
        </div>
        <button type="button" class="btn-remove" onclick="this.parentElement.remove()">X</button>
    `;
    servicesContainer.appendChild(div);
}

// ---- 서버 삭제 ----
async function deleteServer(id) {
    if (!confirm('정말 이 서버를 삭제하시겠습니까?')) return;
    await removeServer(id);
    if (selectedId === id) selectedId = null;
    await loadServers();
}

// ---- 폼 제출 (추가/수정) ----
serverForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('form-id').value;
    const services = [];
    servicesContainer.querySelectorAll('.service-entry').forEach(entry => {
        const name = entry.querySelector('.svc-name-input').value.trim();
        const port = entry.querySelector('.svc-port-input').value.trim();
        const lang = entry.querySelector('.svc-lang-input').value.trim();
        const location = entry.querySelector('.svc-location-input').value.trim();
        const manager = entry.querySelector('.svc-manager-input').value.trim();
        if (name || port) {
            services.push({ name, port, lang, location, manager });
        }
    });

    const serverData = {
        name: document.getElementById('form-name').value.trim(),
        ip: document.getElementById('form-ip').value.trim(),
        location: document.getElementById('form-location').value.trim(),
        model: document.getElementById('form-model').value.trim(),
        cpu: document.getElementById('form-cpu').value.trim(),
        memory: document.getElementById('form-memory').value.trim(),
        disk: document.getElementById('form-disk').value.trim(),
        os: document.getElementById('form-os').value.trim(),
        note: document.getElementById('form-note').value.trim(),
        services,
        active: true
    };

    if (id) {
        const updated = await updateServer(id, serverData);
        selectedId = updated.id;
    } else {
        const created = await createServer(serverData);
        selectedId = created.id;
    }

    closeModal();
    await loadServers();
});

// ---- 이벤트 바인딩 ----
btnAddServer.addEventListener('click', openAddModal);
btnAddService.addEventListener('click', () => addServiceEntry());
btnCancel.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});
searchInput.addEventListener('input', () => renderList(searchInput.value));

// ---- 유틸 ----
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ---- 초기 로드 ----
loadServers();
