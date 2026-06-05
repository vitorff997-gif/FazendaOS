# ⬡ FazendaOS

> Sistema web de gestão para fazendas de gado de corte — leve, gratuito e 100% no navegador.

![FazendaOS](https://img.shields.io/badge/status-ativo-7EE8A2?style=flat-square)
![HTML](https://img.shields.io/badge/HTML-CSS-JS-orange?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

## 📌 Sobre

O FazendaOS nasceu de uma necessidade real: gerenciar o rebanho de uma fazenda de corte de médio porte sem depender de sistemas caros ou complexos. Todo o dado é salvo localmente no navegador — sem servidor, sem custo, sem cadastro.

## ✅ Funcionalidades

### 🐄 Rebanho
- Cadastro completo de animais (brinco, raça, sexo, nascimento, lote, peso, procedência)
- Busca e filtros por sexo e lote
- Edição e exclusão com confirmação

### 💉 Saúde
- Registro de vacinas e vermifugações
- Alertas automáticos de próximas doses (30 dias ou vencidas)
- Histórico sanitário por animal

### 💰 Financeiro
- Lançamentos de receitas e custos
- Categorias: Venda de gado, Ração, Vacina, Mão de obra, Combustível, Outros
- Resumo financeiro do mês atual

### 📊 Relatórios
- Exportação de Rebanho, Vacinas e Financeiro em CSV
- Relatório geral com resumo completo da fazenda

## 🛠 Tecnologias

| Camada | Tecnologia |
|--------|-----------|
| Frontend | HTML5, CSS3, JavaScript puro |
| Dados | localStorage (navegador) |
| Fontes | Google Fonts (Syne + DM Mono) |
| Deploy | Vercel / GitHub Pages |

## 🚀 Como usar

**Opção 1 — Direto no navegador:**
```
Abra o arquivo index.html no Chrome/Firefox/Edge
```

**Opção 2 — Servidor local:**
```bash
# Com Python (já instalado na maioria dos sistemas)
python -m http.server 3000
# Acesse: http://localhost:3000
```

**Opção 3 — Deploy no Vercel:**
1. Faça fork deste repositório
2. Conecte ao [Vercel](https://vercel.com)
3. Deploy automático — gratuito

## 📁 Estrutura do projeto

```
fazendaos/
├── index.html          # Página principal
├── css/
│   └── style.css       # Estilos e design system
├── js/
│   └── app.js          # Toda a lógica da aplicação
└── README.md
```

## 🗺 Roadmap

- [x] Dashboard com resumo geral
- [x] Módulo de rebanho (CRUD completo)
- [x] Módulo de saúde com alertas
- [x] Módulo financeiro
- [x] Exportação CSV
- [ ] Backend com Python + FastAPI
- [ ] Banco de dados com Supabase
- [ ] Login e multi-fazenda
- [ ] Gráficos de evolução de peso
- [ ] App mobile (PWA)

## 📄 Licença

MIT — use, modifique e distribua livremente.

---

Feito com 🌱 por alguém que entende o campo por dentro.
