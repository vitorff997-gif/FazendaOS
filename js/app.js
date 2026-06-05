// ============================
//  FAZENDAOS — APP.JS
//  Dados salvos no localStorage
// ============================

// ---- STATE ----
let animais = JSON.parse(localStorage.getItem('fos_animais') || '[]');
let vacinas = JSON.parse(localStorage.getItem('fos_vacinas') || '[]');
let lancamentos = JSON.parse(localStorage.getItem('fos_lancamentos') || '[]');

// ---- SAVE ----
function salvar() {
  localStorage.setItem('fos_animais', JSON.stringify(animais));
  localStorage.setItem('fos_vacinas', JSON.stringify(vacinas));
  localStorage.setItem('fos_lancamentos', JSON.stringify(lancamentos));
}

// ---- NAVEGAÇÃO ----
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const page = item.dataset.page;
    navegarPara(page);
    // fechar sidebar no mobile
    document.getElementById('sidebar').classList.remove('open');
  });
});

function navegarPara(page) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelector(`[data-page="${page}"]`).classList.add('active');
  document.getElementById(`page-${page}`).classList.add('active');
  document.getElementById('topbar-title').textContent = {
    dashboard: 'Dashboard',
    animais: 'Rebanho',
    saude: 'Saúde',
    financeiro: 'Financeiro',
    relatorios: 'Relatórios'
  }[page];

  // botões contextuais
  document.getElementById('btn-add-animal').style.display = page === 'animais' ? '' : 'none';
  document.getElementById('btn-add-vacina').style.display = page === 'saude' ? '' : 'none';
  document.getElementById('btn-add-lancamento').style.display = page === 'financeiro' ? '' : 'none';

  // renderizar página
  if (page === 'dashboard') renderDashboard();
  if (page === 'animais') renderAnimais();
  if (page === 'saude') renderVacinas();
  if (page === 'financeiro') renderFinanceiro();
}

// menu mobile
document.getElementById('menuToggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// ---- DATA HOJE ----
function formatarData(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function dataBR() {
  return new Date().toLocaleDateString('pt-BR', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
}

// ---- TOAST ----
function toast(msg, tipo = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast show ${tipo}`;
  setTimeout(() => el.className = 'toast', 3000);
}

// ---- MODAIS ----
function abrirModal(tipo) {
  document.getElementById('modal-overlay').classList.add('active');
  document.getElementById(`modal-${tipo}`).classList.add('active');
  if (tipo === 'vacina') popularSelectAnimais();
}

function fecharModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
  limparFormularios();
}

function limparFormularios() {
  ['animal-brinco','animal-nome','animal-raca','animal-sexo','animal-nascimento',
   'animal-lote','animal-peso','animal-procedencia','animal-obs'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  ['vacina-animal','vacina-tipo','vacina-data','vacina-proxima',
   'vacina-responsavel','vacina-dose','vacina-obs'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  ['lanc-tipo','lanc-categoria','lanc-data','lanc-valor','lanc-descricao'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('animal-edit-index').value = '-1';
  document.getElementById('vacina-edit-index').value = '-1';
  document.getElementById('lanc-edit-index').value = '-1';
  document.getElementById('modal-animal-title').textContent = 'Novo Animal';
}

// ---- ANIMAIS ----
function salvarAnimal() {
  const brinco = document.getElementById('animal-brinco').value.trim();
  const raca   = document.getElementById('animal-raca').value;
  const sexo   = document.getElementById('animal-sexo').value;
  if (!brinco || !raca || !sexo) { toast('Preencha os campos obrigatórios (*)', 'error'); return; }

  const editIdx = parseInt(document.getElementById('animal-edit-index').value);
  const animal = {
    brinco, raca, sexo,
    nome:         document.getElementById('animal-nome').value.trim(),
    nascimento:   document.getElementById('animal-nascimento').value,
    lote:         document.getElementById('animal-lote').value.trim(),
    peso:         document.getElementById('animal-peso').value,
    procedencia:  document.getElementById('animal-procedencia').value.trim(),
    obs:          document.getElementById('animal-obs').value.trim(),
    cadastro:     new Date().toISOString().split('T')[0]
  };

  // verifica brinco duplicado (exceto em edição)
  const duplicado = animais.findIndex((a, i) => a.brinco === brinco && i !== editIdx);
  if (duplicado >= 0) { toast(`Brinco "${brinco}" já cadastrado!`, 'error'); return; }

  if (editIdx >= 0) {
    animais[editIdx] = animal;
    toast('Animal atualizado!');
  } else {
    animais.push(animal);
    toast('Animal cadastrado!');
  }

  salvar();
  fecharModal();
  renderAnimais();
  renderDashboard();
}

function editarAnimal(idx) {
  const a = animais[idx];
  document.getElementById('animal-edit-index').value = idx;
  document.getElementById('modal-animal-title').textContent = 'Editar Animal';
  document.getElementById('animal-brinco').value = a.brinco;
  document.getElementById('animal-nome').value = a.nome;
  document.getElementById('animal-raca').value = a.raca;
  document.getElementById('animal-sexo').value = a.sexo;
  document.getElementById('animal-nascimento').value = a.nascimento;
  document.getElementById('animal-lote').value = a.lote;
  document.getElementById('animal-peso').value = a.peso;
  document.getElementById('animal-procedencia').value = a.procedencia;
  document.getElementById('animal-obs').value = a.obs;
  abrirModal('animal');
}

function excluirAnimal(idx) {
  if (!confirm(`Excluir o animal "${animais[idx].brinco}"?`)) return;
  animais.splice(idx, 1);
  salvar();
  renderAnimais();
  renderDashboard();
  toast('Animal removido.');
}

function renderAnimais() {
  const tbody = document.getElementById('animais-tbody');
  const busca  = (document.getElementById('search-animais')?.value || '').toLowerCase();
  const filtroSexo = document.getElementById('filter-sexo')?.value || '';
  const filtroLote = document.getElementById('filter-lote')?.value || '';

  // atualizar select de lotes
  const lotes = [...new Set(animais.map(a => a.lote).filter(Boolean))];
  const selectLote = document.getElementById('filter-lote');
  if (selectLote) {
    const valAtual = selectLote.value;
    selectLote.innerHTML = '<option value="">Todos os lotes</option>' +
      lotes.map(l => `<option value="${l}" ${l===valAtual?'selected':''}>${l}</option>`).join('');
  }

  let lista = animais.filter((a, i) => {
    const matchBusca = !busca || a.brinco.toLowerCase().includes(busca) || a.nome.toLowerCase().includes(busca);
    const matchSexo  = !filtroSexo || a.sexo === filtroSexo;
    const matchLote  = !filtroLote || a.lote === filtroLote;
    return matchBusca && matchSexo && matchLote;
  });

  if (lista.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-td">Nenhum animal encontrado.</td></tr>`;
    return;
  }

  tbody.innerHTML = animais.map((a, i) => {
    const matchBusca = !busca || a.brinco.toLowerCase().includes(busca) || a.nome.toLowerCase().includes(busca);
    const matchSexo  = !filtroSexo || a.sexo === filtroSexo;
    const matchLote  = !filtroLote || a.lote === filtroLote;
    if (!matchBusca || !matchSexo || !matchLote) return '';
    return `
    <tr>
      <td><strong style="color:var(--text)">${a.brinco}</strong></td>
      <td>${a.nome || '—'}</td>
      <td>${a.raca}</td>
      <td><span class="tag tag-${a.sexo === 'Macho' ? 'macho' : 'femea'}">${a.sexo}</span></td>
      <td>${formatarData(a.nascimento)}</td>
      <td>${a.lote || '—'}</td>
      <td>${a.peso ? a.peso + ' kg' : '—'}</td>
      <td>
        <button class="btn-icon" onclick="editarAnimal(${i})">✎ Editar</button>
        <button class="btn-danger" onclick="excluirAnimal(${i})">✕</button>
      </td>
    </tr>`;
  }).join('');
}

// ---- VACINAS ----
function popularSelectAnimais() {
  const select = document.getElementById('vacina-animal');
  select.innerHTML = '<option value="">Selecione...</option>' +
    animais.map(a => `<option value="${a.brinco}">${a.brinco}${a.nome ? ' — ' + a.nome : ''}</option>`).join('');
}

function statusVacina(proxima) {
  if (!proxima) return { label: '—', cls: '' };
  const hoje = new Date(); hoje.setHours(0,0,0,0);
  const prox = new Date(proxima + 'T00:00:00');
  const diff = Math.ceil((prox - hoje) / 86400000);
  if (diff < 0) return { label: 'Vencida', cls: 'tag-vencido' };
  if (diff <= 30) return { label: `${diff}d`, cls: 'tag-alerta' };
  return { label: 'OK', cls: 'tag-ok' };
}

function salvarVacina() {
  const animal = document.getElementById('vacina-animal').value;
  const tipo   = document.getElementById('vacina-tipo').value;
  const data   = document.getElementById('vacina-data').value;
  if (!animal || !tipo || !data) { toast('Preencha os campos obrigatórios (*)', 'error'); return; }

  const editIdx = parseInt(document.getElementById('vacina-edit-index').value);
  const vacina = {
    animal, tipo, data,
    proxima:      document.getElementById('vacina-proxima').value,
    responsavel:  document.getElementById('vacina-responsavel').value.trim(),
    dose:         document.getElementById('vacina-dose').value,
    obs:          document.getElementById('vacina-obs').value.trim()
  };

  if (editIdx >= 0) {
    vacinas[editIdx] = vacina;
    toast('Vacina atualizada!');
  } else {
    vacinas.push(vacina);
    toast('Vacina registrada!');
  }

  salvar();
  fecharModal();
  renderVacinas();
  renderDashboard();
}

function editarVacina(idx) {
  const v = vacinas[idx];
  document.getElementById('vacina-edit-index').value = idx;
  popularSelectAnimais();
  document.getElementById('vacina-animal').value = v.animal;
  document.getElementById('vacina-tipo').value = v.tipo;
  document.getElementById('vacina-data').value = v.data;
  document.getElementById('vacina-proxima').value = v.proxima;
  document.getElementById('vacina-responsavel').value = v.responsavel;
  document.getElementById('vacina-dose').value = v.dose;
  document.getElementById('vacina-obs').value = v.obs;
  abrirModal('vacina');
}

function excluirVacina(idx) {
  if (!confirm('Excluir este registro de vacina?')) return;
  vacinas.splice(idx, 1);
  salvar();
  renderVacinas();
  renderDashboard();
  toast('Vacina removida.');
}

function renderVacinas() {
  const tbody = document.getElementById('vacinas-tbody');
  const alertasBox = document.getElementById('alertas-box');
  const alertasText = document.getElementById('alertas-text');

  const alertas = vacinas.filter(v => {
    if (!v.proxima) return false;
    const s = statusVacina(v.proxima);
    return s.cls === 'tag-alerta' || s.cls === 'tag-vencido';
  });

  if (alertas.length > 0) {
    alertasBox.style.display = 'flex';
    alertasText.textContent = `${alertas.length} vacina(s) vencida(s) ou vencendo em 30 dias — verifique o histórico.`;
  } else {
    alertasBox.style.display = 'none';
  }

  if (vacinas.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-td">Nenhuma vacina registrada.</td></tr>`;
    return;
  }

  tbody.innerHTML = vacinas.map((v, i) => {
    const s = statusVacina(v.proxima);
    return `
    <tr>
      <td><strong style="color:var(--text)">${v.animal}</strong></td>
      <td>${v.tipo}</td>
      <td>${formatarData(v.data)}</td>
      <td>${formatarData(v.proxima)}</td>
      <td>${s.label !== '—' ? `<span class="tag ${s.cls}">${s.label}</span>` : '—'}</td>
      <td>
        <button class="btn-icon" onclick="editarVacina(${i})">✎ Editar</button>
        <button class="btn-danger" onclick="excluirVacina(${i})">✕</button>
      </td>
    </tr>`;
  }).join('');
}

// ---- FINANCEIRO ----
function salvarLancamento() {
  const tipo      = document.getElementById('lanc-tipo').value;
  const categoria = document.getElementById('lanc-categoria').value;
  const data      = document.getElementById('lanc-data').value;
  const valor     = parseFloat(document.getElementById('lanc-valor').value);
  const descricao = document.getElementById('lanc-descricao').value.trim();

  if (!tipo || !categoria || !data || !valor || !descricao) {
    toast('Preencha todos os campos', 'error'); return;
  }

  const editIdx = parseInt(document.getElementById('lanc-edit-index').value);
  const lanc = { tipo, categoria, data, valor, descricao };

  if (editIdx >= 0) {
    lancamentos[editIdx] = lanc;
    toast('Lançamento atualizado!');
  } else {
    lancamentos.push(lanc);
    toast('Lançamento salvo!');
  }

  salvar();
  fecharModal();
  renderFinanceiro();
  renderDashboard();
}

function editarLancamento(idx) {
  const l = lancamentos[idx];
  document.getElementById('lanc-edit-index').value = idx;
  document.getElementById('lanc-tipo').value = l.tipo;
  document.getElementById('lanc-categoria').value = l.categoria;
  document.getElementById('lanc-data').value = l.data;
  document.getElementById('lanc-valor').value = l.valor;
  document.getElementById('lanc-descricao').value = l.descricao;
  abrirModal('lancamento');
}

function excluirLancamento(idx) {
  if (!confirm('Excluir este lançamento?')) return;
  lancamentos.splice(idx, 1);
  salvar();
  renderFinanceiro();
  renderDashboard();
  toast('Lançamento removido.');
}

function formatMoeda(v) {
  return v.toLocaleString('pt-BR', { style:'currency', currency:'BRL' });
}

function calcFinanceiroMes() {
  const agora = new Date();
  const mesAtual = `${agora.getFullYear()}-${String(agora.getMonth()+1).padStart(2,'0')}`;
  const doMes = lancamentos.filter(l => l.data.startsWith(mesAtual));
  const receita = doMes.filter(l => l.tipo === 'receita').reduce((s, l) => s + l.valor, 0);
  const custo   = doMes.filter(l => l.tipo === 'custo').reduce((s, l) => s + l.valor, 0);
  return { receita, custo, saldo: receita - custo };
}

function renderFinanceiro() {
  const { receita, custo, saldo } = calcFinanceiroMes();
  document.getElementById('fin-receita-mes').textContent = formatMoeda(receita);
  document.getElementById('fin-custo-mes').textContent = formatMoeda(custo);
  const saldoEl = document.getElementById('fin-saldo-mes');
  saldoEl.textContent = formatMoeda(saldo);
  saldoEl.style.color = saldo >= 0 ? 'var(--green)' : 'var(--red)';

  const tbody = document.getElementById('lancamentos-tbody');
  const filtroTipo = document.getElementById('filter-tipo-lanc')?.value || '';
  const filtroCat  = document.getElementById('filter-categoria')?.value || '';

  let lista = lancamentos.filter(l =>
    (!filtroTipo || l.tipo === filtroTipo) &&
    (!filtroCat || l.categoria === filtroCat)
  );

  // ordenar por data desc
  lista = [...lancamentos.entries()].filter(([i, l]) =>
    (!filtroTipo || l.tipo === filtroTipo) &&
    (!filtroCat || l.categoria === filtroCat)
  ).sort((a, b) => b[1].data.localeCompare(a[1].data));

  if (lista.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-td">Nenhum lançamento encontrado.</td></tr>`;
    return;
  }

  tbody.innerHTML = lista.map(([i, l]) => `
    <tr>
      <td>${formatarData(l.data)}</td>
      <td style="color:var(--text)">${l.descricao}</td>
      <td>${l.categoria}</td>
      <td><span class="tag tag-${l.tipo}">${l.tipo === 'receita' ? 'Receita' : 'Custo'}</span></td>
      <td style="color:${l.tipo==='receita'?'var(--green)':'var(--red)'}; font-weight:500">${formatMoeda(l.valor)}</td>
      <td>
        <button class="btn-icon" onclick="editarLancamento(${i})">✎ Editar</button>
        <button class="btn-danger" onclick="excluirLancamento(${i})">✕</button>
      </td>
    </tr>
  `).join('');
}

// ---- DASHBOARD ----
function renderDashboard() {
  document.getElementById('data-hoje').textContent = dataBR();

  // Stats
  const total   = animais.length;
  const machos  = animais.filter(a => a.sexo === 'Macho').length;
  const femeas  = animais.filter(a => a.sexo === 'Fêmea').length;
  const alertas = vacinas.filter(v => {
    if (!v.proxima) return false;
    const s = statusVacina(v.proxima);
    return s.cls === 'tag-alerta' || s.cls === 'tag-vencido';
  }).length;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-machos').textContent = machos;
  document.getElementById('stat-femeas').textContent = femeas;
  document.getElementById('stat-alertas').textContent = alertas;

  // Últimos animais
  const ultAnEl = document.getElementById('ultimos-animais');
  const ultimos = animais.slice(-5).reverse();
  ultAnEl.innerHTML = ultimos.length === 0
    ? '<p class="empty-state">Nenhum animal cadastrado ainda.</p>'
    : ultimos.map(a => `
      <div class="mini-item">
        <span class="mini-item-label"><strong>${a.brinco}</strong> ${a.nome ? '— ' + a.nome : ''}</span>
        <span class="tag tag-${a.sexo === 'Macho' ? 'macho' : 'femea'}">${a.raca}</span>
      </div>`).join('');

  // Próximas vacinas
  const proxVacEl = document.getElementById('proximas-vacinas');
  const proxVacs = vacinas
    .filter(v => v.proxima)
    .sort((a, b) => a.proxima.localeCompare(b.proxima))
    .slice(0, 5);
  proxVacEl.innerHTML = proxVacs.length === 0
    ? '<p class="empty-state">Nenhuma vacina registrada ainda.</p>'
    : proxVacs.map(v => {
      const s = statusVacina(v.proxima);
      return `
      <div class="mini-item">
        <span class="mini-item-label">${v.animal} — ${v.tipo}</span>
        <span class="tag ${s.cls}">${formatarData(v.proxima)}</span>
      </div>`;
    }).join('');

  // Financeiro mini
  const { receita, custo, saldo } = calcFinanceiroMes();
  document.getElementById('fm-receita').textContent = formatMoeda(receita);
  document.getElementById('fm-custo').textContent = formatMoeda(custo);
  const fmSaldo = document.getElementById('fm-saldo');
  fmSaldo.textContent = formatMoeda(saldo);
  fmSaldo.style.color = saldo >= 0 ? 'var(--green)' : 'var(--red)';
}

// ---- RELATÓRIOS ----
function exportarCSV(tipo) {
  let headers, rows, filename;

  if (tipo === 'animais') {
    headers = ['Brinco','Nome','Raça','Sexo','Nascimento','Lote','Peso (kg)','Procedência','Observações','Cadastro'];
    rows = animais.map(a => [a.brinco, a.nome, a.raca, a.sexo, a.nascimento, a.lote, a.peso, a.procedencia, a.obs, a.cadastro]);
    filename = 'fazendaos_rebanho.csv';
  } else if (tipo === 'vacinas') {
    headers = ['Animal','Tipo','Data Aplicação','Próxima Dose','Responsável','Dose (ml)','Observações'];
    rows = vacinas.map(v => [v.animal, v.tipo, v.data, v.proxima, v.responsavel, v.dose, v.obs]);
    filename = 'fazendaos_vacinas.csv';
  } else {
    headers = ['Data','Descrição','Categoria','Tipo','Valor (R$)'];
    rows = lancamentos.map(l => [l.data, l.descricao, l.categoria, l.tipo, l.valor]);
    filename = 'fazendaos_financeiro.csv';
  }

  const csv = [headers, ...rows]
    .map(r => r.map(c => `"${(c||'').toString().replace(/"/g,'""')}"`).join(','))
    .join('\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
  toast(`Arquivo ${filename} exportado!`);
}

function gerarResumo() {
  const { receita, custo, saldo } = calcFinanceiroMes();
  const hoje = new Date().toLocaleDateString('pt-BR');
  const resumo = `RELATÓRIO GERAL — FazendaOS
Gerado em: ${hoje}
${'─'.repeat(40)}

REBANHO
  Total de animais : ${animais.length}
  Machos           : ${animais.filter(a=>a.sexo==='Macho').length}
  Fêmeas           : ${animais.filter(a=>a.sexo==='Fêmea').length}
  Lotes cadastrados: ${[...new Set(animais.map(a=>a.lote).filter(Boolean))].length}

SAÚDE
  Registros de vacinas : ${vacinas.length}
  Alertas pendentes    : ${vacinas.filter(v=>{
    if(!v.proxima)return false;
    const s=statusVacina(v.proxima);
    return s.cls==='tag-alerta'||s.cls==='tag-vencido';
  }).length}

FINANCEIRO (MÊS ATUAL)
  Receitas : ${formatMoeda(receita)}
  Custos   : ${formatMoeda(custo)}
  Saldo    : ${formatMoeda(saldo)}
  Total de lançamentos: ${lancamentos.length}
${'─'.repeat(40)}`;

  const box = document.getElementById('resumo-box');
  box.style.display = 'block';
  box.textContent = resumo;
  box.scrollIntoView({ behavior: 'smooth' });
  toast('Resumo gerado!');
}

// ---- INIT ----
document.getElementById('data-hoje').textContent = dataBR();
renderDashboard();
