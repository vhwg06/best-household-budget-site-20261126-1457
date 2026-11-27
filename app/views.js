// views.js — one render function per page. Each takes the current month and
// returns an HTML string. No data lives here: every number comes from data.js,
// every chart from charts.js. User input is escaped before it is shown.

import { CATEGORIES, GOALS_SEED, HOUSEHOLD, MONTHS, budgetStatus, categoryOf, insights, money, moneyExact, monthLabel, monthShort, monthSummary, monthTx, spendByCategory, store } from './data.js';
import { barsVertical, budgetBar, donut } from './charts.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function monthNav(month) {
  const i = MONTHS.indexOf(month);
  const prev = i > 0 ? MONTHS[i - 1] : null;
  const next = i < MONTHS.length - 1 ? MONTHS[i + 1] : null;
  return `<div class="month-nav" role="group" aria-label="Choose month">
    ${prev ? `<a class="month-btn" href="#/month/${prev}" aria-label="Previous month">‹ ${monthShort(prev)}</a>` : '<span class="month-btn disabled">‹</span>'}
    <strong class="month-current">${monthLabel(month)}</strong>
    ${next ? `<a class="month-btn" href="#/month/${next}" aria-label="Next month">${monthShort(next)} ›</a>` : '<span class="month-btn disabled">›</span>'}
  </div>`;
}

function kpiCards(s) {
  const rate = s.income > 0 ? Math.round((s.savings / s.income) * 100) : 0;
  const over = s.remaining < 0;
  return `<section class="kpis" aria-label="Month at a glance">
    <article class="kpi"><span class="kpi-label">Income</span><strong class="kpi-value good">${money(s.income)}</strong><span class="kpi-note">${HOUSEHOLD.members.map((m) => esc(m.name.split(' ')[0])).join(' + ')} + side work</span></article>
    <article class="kpi"><span class="kpi-label">Spent</span><strong class="kpi-value">${money(s.spending)}</strong><span class="kpi-note">${s.txCount} transactions · budget ${money(s.budgetTotal)}</span></article>
    <article class="kpi"><span class="kpi-label">Set aside</span><strong class="kpi-value">${money(s.savings)}</strong><span class="kpi-note">savings rate ${rate}%</span></article>
    <article class="kpi ${over ? 'alert' : ''}"><span class="kpi-label">Left over</span><strong class="kpi-value ${over ? 'bad' : 'good'}">${money(s.remaining)}</strong><span class="kpi-note">${over ? 'Over plan — see Budgets' : 'free to save or spend'}</span></article>
  </section>`;
}

function txRow(t) {
  const cat = categoryOf(t.cat);
  const isIncome = t.type === 'income';
  return `<tr>
    <td class="tx-date">${esc(t.date.slice(5))}</td>
    <td class="tx-desc">${esc(t.desc)}</td>
    <td><span class="tag" style="--tag:${cat.color}">${esc(cat.label)}</span></td>
    <td class="tx-amount ${isIncome ? 'good' : ''}">${isIncome ? '+' : '−'}${moneyExact(t.amount)}</td>
    <td><button class="icon-btn" data-delete-tx="${esc(t.id)}" aria-label="Delete ${esc(t.desc)}">✕</button></td>
  </tr>`;
}

export function viewDashboard(month) {
  const s = monthSummary(month);
  const rows = spendByCategory(month);
  const { over } = budgetStatus(month);
  const recent = monthTx(month).slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const topRows = rows.filter((r) => r.spent > 0).slice(0, 5);
  const legend = rows.filter((r) => r.spent > 0).map((r) => `
    <li><span class="dot" style="background:${r.color}"></span>${esc(r.label)}
      <strong>${money(r.spent)}</strong><span class="pct">${Math.round((r.spent / Math.max(s.spending, 1)) * 100)}%</span></li>`).join('');
  return `
  <div class="page-head">
    <div><h1>Good evening, Hart family</h1>
    <p class="lede">November is on track: ${money(s.remaining)} left after spending and savings. ${over.length ? `<span class="warn">${over.length} categor${over.length === 1 ? 'y is' : 'ies are'} over budget.</span>` : 'Every category is inside its budget.'}</p></div>
    ${monthNav(month)}
  </div>
  ${kpiCards(s)}
  <div class="grid-2">
    <section class="card" aria-label="Where the money went">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donut(rows)}<ul class="legend">${legend}</ul></div>
      <p class="card-link"><a href="#/budgets">See all budgets →</a></p>
    </section>
    <section class="card" aria-label="Budget watch">
      <h2>Budget watch</h2>
      <ul class="budget-mini">
        ${rows.slice(0, 5).map((r) => {
          const pct = r.budget > 0 ? Math.round((r.spent / r.budget) * 100) : 0;
          return `<li><div class="bm-top"><span>${esc(r.label)}</span><span><strong>${money(r.spent)}</strong> of ${money(r.budget)} · ${pct}%</span></div>${budgetBar(r.spent, r.budget, r.color)}</li>`;
        }).join('')}
      </ul>
      <p class="card-link"><a href="#/budgets">Adjust budgets →</a></p>
    </section>
  </div>
  <div class="grid-2">
    <section class="card" aria-label="Recent transactions">
      <h2>Recent transactions</h2>
      <div class="table-scroll"><table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${recent.map(txRow).join('')}</tbody></table></div>
      <p class="card-link"><a href="#/transactions">All ${s.txCount} transactions →</a></p>
    </section>
    <section class="card" aria-label="Goals">
      <h2>Savings goals</h2>
      <ul class="goals-mini">
        ${store.state.goals.map((g) => {
          const pct = Math.round((g.saved / g.target) * 100);
          return `<li><div class="bm-top"><span>${esc(g.name)}</span><span><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${pct}%</span></div>${budgetBar(g.saved, g.target, '#2f6b4f')}</li>`;
        }).join('')}
      </ul>
      <p class="card-link"><a href="#/goals">Grow a goal →</a></p>
    </section>
  </div>
  <section class="card tips" aria-label="This month in plain words">
    <h2>This month, in plain words</h2>
    <ul>${insights(month).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
  </section>`;
}

export function viewTransactions(month, filter = 'all', query = '') {
  const all = monthTx(month).slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const q = query.trim().toLowerCase();
  const shown = all.filter((t) => (filter === 'all' || t.cat === filter) && (!q || t.desc.toLowerCase().includes(q)));
  const s = monthSummary(month);
  const opts = ['all', ...CATEGORIES.map((c) => c.id), 'income']
    .map((id) => `<option value="${id}" ${id === filter ? 'selected' : ''}>${id === 'all' ? 'All categories' : esc(categoryOf(id).label)}</option>`).join('');
  return `
  <div class="page-head">
    <div><h1>Transactions</h1>
    <p class="lede">${shown.length} of ${all.length} in ${monthLabel(month)} · ${money(s.income)} in, ${money(s.spending + s.savings)} out.</p></div>
    ${monthNav(month)}
  </div>
  <div class="grid-2">
    <section class="card" aria-label="Add a transaction">
      <h2>Add a transaction</h2>
      <form id="add-tx" class="form">
        <label>Date <input type="date" name="date" value="${month}-26" required></label>
        <label>What <input type="text" name="desc" placeholder="e.g. FreshMart weekly shop" maxlength="80" required></label>
        <label>Category <select name="cat">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}<option value="income">Income</option></select></label>
        <label>Type <select name="type"><option value="expense">Spending</option><option value="income">Income</option></select></label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
        <button class="btn primary" type="submit">Add to the books</button>
        <p class="form-note" id="add-tx-note" role="status"></p>
      </form>
    </section>
    <section class="card" aria-label="Find a transaction">
      <h2>Find it</h2>
      <form id="filter-tx" class="form">
        <label>Category <select name="filter">${opts}</select></label>
        <label>Search <input type="search" name="query" value="${esc(query)}" placeholder="Search what it was…"></label>
        <button class="btn" type="submit">Filter</button>
        <button class="btn ghost" type="button" id="export-csv">Download CSV</button>
      </form>
      <p class="hint">Everything is stored in this browser only — nothing leaves the household.</p>
    </section>
  </div>
  <section class="card" aria-label="Transaction list">
    <h2>All transactions</h2>
    ${shown.length ? `<div class="table-scroll"><table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
    <tbody>${shown.map(txRow).join('')}</tbody></table></div>` : '<p class="empty">Nothing matches that filter. Try another category or clear the search.</p>'}
  </section>`;
}

export function viewBudgets(month) {
  const { rows, over, near } = budgetStatus(month);
  const s = monthSummary(month);
  return `
  <div class="page-head">
    <div><h1>Budgets</h1>
    <p class="lede">Monthly plan: ${money(s.budgetTotal)} across ${CATEGORIES.length} categories. ${over.length ? `<span class="warn">${over.map((r) => esc(r.label)).join(', ')} over budget.</span>` : 'Nothing over budget.'} ${near.length ? `${near.length} categor${near.length === 1 ? 'y is' : 'ies are'} close to the line.` : ''}</p></div>
    ${monthNav(month)}
  </div>
  ${kpiCards(s)}
  <section class="card" aria-label="Budgets by category">
    <h2>By category — ${monthLabel(month)}</h2>
    <ul class="budget-list">
      ${rows.map((r) => {
        const pct = r.budget > 0 ? Math.round((r.spent / r.budget) * 100) : 0;
        const state = r.spent > r.budget ? 'over' : r.spent >= r.budget * 0.85 ? 'near' : 'ok';
        return `<li class="budget-row ${state}">
          <div class="br-label"><span class="dot" style="background:${r.color}"></span><div><strong>${esc(r.label)}</strong><span class="br-sub">${money(r.spent)} spent · ${r.spent > r.budget ? `${money(r.spent - r.budget)} over` : `${money(r.budget - r.spent)} left`}</span></div></div>
          <div class="br-bar">${budgetBar(r.spent, r.budget, r.color, 320, 12)}</div>
          <div class="br-pct ${state}">${pct}%</div>
          <label class="br-edit">Budget $ <input type="number" min="0" step="10" value="${r.budget}" data-budget-for="${r.id}" aria-label="Monthly budget for ${esc(r.label)}"></label>
        </li>`;
      }).join('')}
    </ul>
    <p class="hint">Change a budget amount and it saves at once — the dashboard and reports follow.</p>
  </section>
  <section class="card tips" aria-label="How we set budgets">
    <h2>How the Harts set a budget</h2>
    <p>Start with the fixed bills (housing, utilities), give groceries a real number from the last three months' average, then cap the flexible stuff — dining, entertainment, clothes — at what is left after savings. Review on the 1st, not when the money runs out.</p>
  </section>`;
}

export function viewGoals(month) {
  const totalSaved = store.state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = store.state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="page-head">
    <div><h1>Savings goals</h1>
    <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} across ${store.state.goals.length} goals — ${Math.round((totalSaved / totalTarget) * 100)}% of the way there.</p></div>
    ${monthNav(month)}
  </div>
  <div class="goals-grid">
    ${store.state.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      const left = g.target - g.saved;
      return `<article class="card goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="goal-note">${esc(g.note)}</p>
        <div class="goal-numbers"><strong>${money(g.saved)}</strong><span>of ${money(g.target)} · ${pct}%</span></div>
        ${budgetBar(g.saved, g.target, '#2f6b4f', 320, 12)}
        <p class="goal-left">${left > 0 ? `${money(left)} to go` : 'Reached — time to celebrate, then set the next one.'}</p>
        <form class="goal-form" data-goal="${g.id}">
          <label>Add $ <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
          <button class="btn primary" type="submit">Add to goal</button>
        </form>
      </article>`;
    }).join('')}
  </div>
  <section class="card tips" aria-label="About the goals">
    <h2>How goals get funded</h2>
    <p>Every payday, ${money(1500)} moves out first — ${money(900)} to the emergency fund and ${money(600)} to the next goal in line — before any spending happens. What is left is the month's real budget, not the other way round.</p>
  </section>`;
}

export function viewReports(month) {
  const bars = MONTHS.map((m, i) => ({ label: monthShort(m), value: monthSummary(m).spending, highlight: i === MONTHS.indexOf(month) }));
  const rows = spendByCategory(month);
  const s = monthSummary(month);
  const avgSpend = Math.round(MONTHS.reduce((sum, m) => sum + monthSummary(m).spending, 0) / MONTHS.length);
  const avgSave = Math.round(MONTHS.reduce((sum, m) => sum + monthSummary(m).savings, 0) / MONTHS.length);
  return `
  <div class="page-head">
    <div><h1>Reports</h1>
    <p class="lede">Three months of the household's money, side by side. Average spending ${money(avgSpend)}/month, average set aside ${money(avgSave)}/month.</p></div>
    ${monthNav(month)}
  </div>
  <div class="grid-2">
    <section class="card" aria-label="Spending trend">
      <h2>Spending trend — last 3 months</h2>
      ${barsVertical(bars.map((b) => ({ label: b.label, value: b.value })), 560, 220, MONTHS.indexOf(month))}
      <p class="hint">${monthLabel(month)}: ${money(s.spending)} spent, ${money(s.savings)} saved.</p>
    </section>
    <section class="card" aria-label="Category table">
      <h2>Where it went — ${monthLabel(month)}</h2>
      <div class="table-scroll"><table class="tx-table"><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Budget</th><th class="num">Share</th></tr></thead>
      <tbody>${rows.filter((r) => r.spent > 0).map((r) => `<tr><td><span class="dot" style="background:${r.color}"></span> ${esc(r.label)}</td><td class="num">${money(r.spent)}</td><td class="num">${money(r.budget)}</td><td class="num">${Math.round((r.spent / Math.max(s.spending, 1)) * 100)}%</td></tr>`).join('')}</tbody></table></div>
    </section>
  </div>
  <section class="card" aria-label="Household">
    <h2>The household</h2>
    <div class="table-scroll"><table class="tx-table"><thead><tr><th>Member</th><th>Role</th><th class="num">Monthly income</th></tr></thead>
    <tbody>${HOUSEHOLD.members.map((m) => `<tr><td>${esc(m.name)}</td><td>${esc(m.role)}</td><td class="num">${money(m.income)}</td></tr>`).join('')}
    <tr><td>Side work</td><td>Weekend tutoring</td><td class="num">${money(HOUSEHOLD.sideIncome)}</td></tr>
    <tr class="total-row"><td><strong>Household total</strong></td><td></td><td class="num"><strong>${money(HOUSEHOLD.members.reduce((a, m) => a + m.income, 0) + HOUSEHOLD.sideIncome)}</strong></td></tr></tbody></table></div>
    <p class="hint">Two adults, two kids (Leo, 9, and June, 7), one mortgage, one car. Figures are the household's own — edit them by adding transactions and budgets; the reports follow.</p>
  </section>
  <section class="card tips" aria-label="Insights">
    <h2>What the numbers say</h2>
    <ul>${insights(month).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
  </section>`;
}

export const VIEWS = {
  dashboard: viewDashboard,
  transactions: viewTransactions,
  budgets: viewBudgets,
  goals: viewGoals,
  reports: viewReports,
};
