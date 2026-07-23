const storageKey = 'saldo-data-v1';
const defaults = { name: '', income: 0, fixedCosts: 0, budgets: { Lebensmittel: 450, Mobilität: 150, Freizeit: 180, Gesundheit: 80, Sonstiges: 120 }, expenses: [] };
let data = JSON.parse(localStorage.getItem(storageKey)) || structuredClone(defaults);
let selectedMonth = new Date();
const categories = { Lebensmittel: ['🛒', '#e5f1de', '#679b56'], Mobilität: ['⌁', '#e2eefb', '#4c85c4'], Freizeit: ['✦', '#fff0d9', '#de8b2a'], Gesundheit: ['♡', '#f5e4ed', '#bd6d96'], Sonstiges: ['•', '#eee9e5', '#84766d'] };
const euro = value => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value);
const save = () => localStorage.setItem(storageKey, JSON.stringify(data));
const dateInMonth = d => { const x = new Date(d); return x.getFullYear() === selectedMonth.getFullYear() && x.getMonth() === selectedMonth.getMonth(); };
function render() {
  const month = selectedMonth.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
  document.querySelector('#monthLabel').textContent = month;
  document.querySelector('#userName').textContent = data.name || 'Marie'; document.querySelector('#profileInitial').textContent = (data.name || 'M').charAt(0).toUpperCase();
  const expenses = data.expenses.filter(x => dateInMonth(x.date)); const variable = expenses.reduce((s, x) => s + x.amount, 0); const total = data.fixedCosts + variable; const available = data.income - total; const ratio = data.income ? Math.min(total / data.income * 100, 100) : 0;
  document.querySelector('#availableBalance').textContent = euro(available); document.querySelector('#incomeValue').textContent = euro(data.income); document.querySelector('#expenseValue').textContent = euro(total); document.querySelector('#meterFill').style.width = ratio + '%'; document.querySelector('#meterLabel').textContent = `${Math.round(ratio)} % deines Einkommens verplant`;
  document.querySelector('#monthlyMessage').textContent = available >= 0 ? `Dir bleiben noch ${euro(available)} für ${month}.` : `Du liegst ${euro(Math.abs(available))} über deinem Monatsbudget.`;
  const sums = Object.fromEntries(Object.keys(categories).map(c => [c, expenses.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0)]));
  document.querySelector('#categoryList').innerHTML = Object.keys(categories).map(c => { const [icon,bg,color] = categories[c], budget = data.budgets[c] || 0, spent = sums[c]; return `<div class="category-row"><span class="category-icon" style="background:${bg}">${icon}</span><div class="cat-info"><div class="cat-name">${c}<span>${euro(spent)} von ${euro(budget)}</span></div><div class="bar"><div style="width:${budget ? Math.min(spent/budget*100,100) : 0}%;background:${color}"></div></div></div><strong>${budget ? Math.round(spent/budget*100) : 0}%</strong></div>` }).join('');
  const list = document.querySelector('#transactionList'); document.querySelector('#emptyTransactions').hidden = expenses.length > 0; list.innerHTML = expenses.sort((a,b) => new Date(b.date)-new Date(a.date)).slice(0,5).map(e => { const [icon,bg] = categories[e.category]; return `<div class="transaction"><span class="transaction-icon" style="background:${bg}">${icon}</span><div><div class="transaction-title">${e.title}</div><div class="transaction-date">${new Date(e.date).toLocaleDateString('de-DE',{day:'2-digit',month:'short'})} · ${e.category}</div></div><strong class="transaction-amount">−${euro(e.amount)}</strong></div>` }).join('');
}
function open(id) { document.querySelector(id).showModal(); }
document.querySelectorAll('#openExpense').forEach(b => b.addEventListener('click', () => { document.querySelector('[name=date]').value = new Date().toISOString().slice(0,10); open('#expenseDialog'); }));
document.querySelector('#editProfile').onclick = () => { const f = document.querySelector('#profileForm'); f.name.value=data.name; f.income.value=data.income||''; f.fixedCosts.value=data.fixedCosts||''; open('#profileDialog'); };
document.querySelector('#profileForm').addEventListener('submit', e => { if (e.submitter.value === 'cancel') return; const f=e.currentTarget; data.name=f.name.value.trim(); data.income=Number(f.income.value); data.fixedCosts=Number(f.fixedCosts.value); save(); render(); });
document.querySelector('#expenseForm').addEventListener('submit', e => { if(e.submitter.value==='cancel')return; const f=e.currentTarget; data.expenses.push({title:f.title.value.trim(),amount:Number(f.amount.value),category:f.category.value,date:f.date.value}); save(); render(); f.reset(); });
document.querySelector('#openBudget').onclick=()=>{document.querySelector('#budgetFields').innerHTML=Object.keys(categories).map(c=>`<label>${c} (€)<input required min="0" step="0.01" type="number" name="${c}" value="${data.budgets[c]||0}"></label>`).join('');open('#budgetDialog')};
document.querySelector('#budgetForm').addEventListener('submit',e=>{if(e.submitter.value==='cancel')return;Object.keys(categories).forEach(c=>data.budgets[c]=Number(e.currentTarget.elements[c].value));save();render()});
document.querySelector('#previousMonth').onclick=()=>{selectedMonth.setMonth(selectedMonth.getMonth()-1);render()};document.querySelector('#nextMonth').onclick=()=>{selectedMonth.setMonth(selectedMonth.getMonth()+1);render()};
render(); if (!data.name) open('#profileDialog');
