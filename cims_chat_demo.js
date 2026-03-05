/**
 * CIMS Chat Demo - Architecture & Logic
 * -------------------------------------
 * This file mocks the behavior of the CIMS backend and LLM response parsing.
 * 
 * Concept: 
 * 1. User sends a query regarding filtered cases.
 * 2. Backend formats the case data and sends it with the prompt to LiteLLM.
 * 3. The LLM (e.g., Claude, GPT-4) replies with structured blocks (text, tables, charts).
 * 4. The frontend  loops through these JSON blocks and renders them live.
 */

// ─── CASE CARD DATA ─────────────────────────────────────────────────────────

const casesData = [
  {
    id: 5490189,
    title: 'Odd wind noise while driving over 55 MPH',
    text: 'Check seals on moonroof. If you have a gap, even a smallest one, it can be a source of this noise. Had it – dealer replaced seal – no more noise.',
    status: 'Published',
    tags: ['First-hand experience', 'BMW X5', 'USA'],
    mileage: null,
    ratings: [
      { label: 'Driving noise', positive: false, filled: 7 },
      { label: 'Problem solving', positive: true, filled: 9 }
    ],
    source: 'reddit.com',
    date: '30.12.2025 05:59',
    url: true
  },
  {
    id: 3812044,
    title: 'Brake pedal feels spongy after highway run — Urus SE',
    text: 'After approximately 45 mins on the autobahn the pedal starts feeling soft. Only happens when warm. Dealer bled the brakes but it came back after two weeks.',
    status: 'Published',
    tags: ['First-hand experience', 'Lamborghini Urus', 'Germany'],
    mileage: '12 400 km',
    ratings: [
      { label: 'Driving noise', positive: false, filled: 2 },
      { label: 'Problem solving', positive: false, filled: 3 }
    ],
    source: 'forum.lamborghini.com',
    date: '14.11.2024 09:22',
    url: true
  },
  {
    id: 4011887,
    title: 'Complete brake fade at low temperature — Urus Performante',
    text: 'Outside temp was -8°C. Brakes faded completely approaching a roundabout. Nearly caused an accident. Batch BR-2024-Q3 pads. Dealer replaced under warranty.',
    status: 'Published',
    tags: ['Safety report', 'Lamborghini Urus', 'Norway'],
    mileage: '8 220 km',
    ratings: [
      { label: 'Safety issue', positive: false, filled: 10 },
      { label: 'Dealer response', positive: true, filled: 8 }
    ],
    source: 'lambochat.no',
    date: '09.10.2024 18:44',
    url: true
  },
  {
    id: 3955612,
    title: 'Brake warning light on — part number LB-URU-BP-4421-F',
    text: 'Got the warning light for front pads after only 6k km. Confirmed defective batch. Dealer has the replacement pads ready. Waiting for appointment.',
    status: 'In review',
    tags: ['Warranty claim', 'Lamborghini Urus', 'Sweden'],
    mileage: '6 050 km',
    ratings: [
      { label: 'Urgency', positive: false, filled: 8 },
      { label: 'Dealer availability', positive: true, filled: 6 }
    ],
    source: 'clublamborghini.se',
    date: '22.10.2024 11:05',
    url: true
  },
  {
    id: 3760091,
    title: 'Vibration through brake pedal at highway speeds',
    text: 'Noticeable judder when braking from above 120 km/h. Rotors were checked and look fine. Mechanic suspects uneven pad deposits from premature wear.',
    status: 'Published',
    tags: ['Technical analysis', 'Lamborghini Urus', 'Austria'],
    mileage: '15 300 km',
    ratings: [
      { label: 'Discomfort level', positive: false, filled: 6 },
      { label: 'Problem solving', positive: true, filled: 7 }
    ],
    source: 'motor.at',
    date: '03.11.2024 14:30',
    url: false
  },
  {
    id: 4102334,
    title: 'Rear brake squeal cold start every morning',
    text: 'Every single morning below about 5°C, the rear brakes squeal loudly for the first 1–2 km. Stops completely once warm. Forum says it\'s a pad compound issue.',
    status: 'Published',
    tags: ['First-hand experience', 'Lamborghini Urus', 'Finland'],
    mileage: '9 800 km',
    ratings: [
      { label: 'Noise severity', positive: false, filled: 7 },
      { label: 'Impact on driving', positive: false, filled: 4 }
    ],
    source: 'supercars.fi',
    date: '18.11.2024 07:15',
    url: true
  },
  {
    id: 3688441,
    title: 'Dealer confirmed defective batch — LB-URU-BP-4421-R',
    text: 'My SA confirmed that the rear pads (part# LB-URU-BP-4421-R) from batch BR-2024-Q3 are under a voluntary recall. Replacement scheduled for next week.',
    status: 'Published',
    tags: ['Recall info', 'Lamborghini Urus', 'Denmark'],
    mileage: '11 100 km',
    ratings: [
      { label: 'Dealer transparency', positive: true, filled: 9 },
      { label: 'Customer satisfaction', positive: true, filled: 8 }
    ],
    source: 'lambo-owners.dk',
    date: '05.12.2024 16:55',
    url: true
  },
  {
    id: 4233900,
    title: 'Brake dust excessive and dark — abnormal wear pattern',
    text: 'Noticed very heavy dark dust on all four wheels after just 2 000 km. Never seen this with my previous Urus. Pad material seems to degrade unusually fast.',
    status: 'Published',
    tags: ['Wear report', 'Lamborghini Urus', 'Poland'],
    mileage: '2 100 km',
    ratings: [
      { label: 'Wear severity', positive: false, filled: 8 },
      { label: 'Visual impact', positive: false, filled: 5 }
    ],
    source: 'forum.superauta.pl',
    date: '28.10.2024 10:42',
    url: true
  },
  {
    id: 3501278,
    title: 'Brake caliper seal failure — leaking fluid at rear left',
    text: 'Found brake fluid on the inside of the rear left wheel. Dealer confirmed caliper seal kit (LB-URU-BC-2291) failed. Repaired under warranty, no charge.',
    status: 'Closed',
    tags: ['Warranty claim', 'Lamborghini Urus', 'France'],
    mileage: '18 700 km',
    ratings: [
      { label: 'Safety risk', positive: false, filled: 9 },
      { label: 'Repair quality', positive: true, filled: 10 }
    ],
    source: 'supercar-forum.fr',
    date: '12.09.2024 13:20',
    url: true
  },
  {
    id: 4388756,
    title: 'ABS activating at low speed on dry roads — false trigger',
    text: 'ABS kicks in randomly when slowing to under 10 km/h on completely dry, flat surfaces. Happened 4 times in one week. Dealer says pads are the culprit.',
    status: 'In review',
    tags: ['Safety report', 'Lamborghini Urus', 'Germany'],
    mileage: '7 600 km',
    ratings: [
      { label: 'Safety concern', positive: false, filled: 9 },
      { label: 'ABS reliability', positive: false, filled: 8 }
    ],
    source: 'motor-talk.de',
    date: '07.12.2024 08:33',
    url: true
  }
];

// ─── CASE CARD RENDERER ─────────────────────────────────────────────────────

function makeRatingBar(filled, positive, total = 12) {
  const color = positive ? 'filled-green' : 'filled-red';
  let html = '<div class="rating-bar">';
  for (let i = 0; i < total; i++) {
    html += `<span class="${i < filled ? color : 'empty'}"></span>`;
  }
  html += '</div>';
  return html;
}

function makeStatusColor(status) {
  if (status === 'Published') return 'color:var(--teal)';
  if (status === 'In review') return 'color:var(--gold)';
  if (status === 'Closed') return 'color:var(--muted)';
  return '';
}

function renderCaseCard(c) {
  const card = document.createElement('div');
  card.className = 'case-card';

  const tagHtml = c.tags.map(t => `
        <div class="case-tag">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M21.41 11.58l-9-9A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 .59 1.42l9 9A2 2 0 0 0 13 22a2 2 0 0 0 1.41-.59l7-7A2 2 0 0 0 22 13a2 2 0 0 0-.59-1.42z"/><circle cx="7" cy="7" r="1.5" fill="white"/></svg>
          ${t}
        </div>`).join('');

  const ratingHtml = c.ratings.map(r => `
        <div class="case-rating-row">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          <span style="min-width:90px">${r.label}</span>
          ${makeRatingBar(r.filled, r.positive)}
        </div>`).join('');

  const footerIcons = `
        <span>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
          ${c.source}
        </span>
        <span>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          ${c.date}
        </span>
        ${c.url ? `<span>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          Url
        </span>` : ''}
        <span>ID: ${c.id}</span>
      `;

  card.innerHTML = `
        <div class="case-card-header">
          <div class="case-title">${c.title}</div>
          <div class="case-status" style="${makeStatusColor(c.status)}">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            ${c.status}
          </div>
        </div>
        <div class="case-body">
          <div class="case-text">${c.text}</div>
          <div class="case-tags">${tagHtml}</div>
        </div>
        <div class="case-divider"></div>
        <div class="case-mileage">#Mileage: <em>${c.mileage ? c.mileage : 'not set'}</em></div>
        <div class="case-divider"></div>
        <div class="case-ratings">
          <div class="case-rating-list">${ratingHtml}</div>
        </div>
        <div class="case-footer">
          <div class="case-footer-left">${footerIcons}</div>
          <div class="case-footer-actions">
            <div class="case-action-btn">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit
            </div>
            <div class="case-action-btn">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.51"/></svg>
              History
            </div>
            <div class="case-action-btn muted">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/></svg>
              Marked
            </div>
            <div class="case-action-btn red">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              Unpublish
            </div>
          </div>
        </div>
      `;

  card.addEventListener('click', () => {
    document.querySelectorAll('.case-card').forEach(el => el.classList.remove('selected'));
    card.classList.add('selected');
  });

  return card;
}

function renderCases() {
  const list = document.getElementById('casesList');
  casesData.forEach(c => list.appendChild(renderCaseCard(c)));
}

// ─── DRAG-TO-RESIZE DIVIDER ─────────────────────────────────────────────────

(function initDivider() {
  const divider = document.getElementById('divider');
  const panel = document.getElementById('casesPanel');
  const workspace = document.getElementById('workspace');
  let dragging = false;

  divider.addEventListener('mousedown', e => {
    dragging = true;
    divider.classList.add('dragging');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    e.preventDefault();
  });

  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    const rect = workspace.getBoundingClientRect();
    let newW = e.clientX - rect.left;
    const minW = 220;
    const maxW = rect.width - 300 - 5; // leave at least 300px for AI panel
    newW = Math.max(minW, Math.min(maxW, newW));
    panel.style.width = newW + 'px';
  });

  document.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    divider.classList.remove('dragging');
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  });
})();

// ─── FILTER SIDEBAR LOGIC ───────────────────────────────────────────────────

function toggleFilterSidebar() {
  const sidebar = document.getElementById('filterSidebar');
  if (sidebar) {
    sidebar.classList.toggle('open');
  }
}

// ─── SIMULATED AI RESPONSE DATA ─────────────────────────────────────────────

const aiResponseParts = [
  {
    type: 'text',
    content: `
      <p>After analyzing all <strong>847 brake-related cases</strong> across the Lamborghini Urus fleet for Q3–Q4 2024, a clear root cause pattern emerges.</p>
      <div class="highlight-box">
        <strong>Primary Root Cause:</strong> Supplier batch <code style="background:#eef;padding:1px 5px;border-radius:3px;font-family:'DM Mono',monospace;font-size:12px">BR-2024-Q3</code> from Brembo, shipped in late July 2024, contains a brake compound with insufficient cold-weather performance. The compound degrades prematurely below 5°C, causing progressive brake fade and, in severe cases, complete loss of braking force.
      </div>
      <p>The failure presents as a soft pedal feel initially, escalating to a spongy pedal within 3–6 weeks of regular use in cold conditions. <strong>68% of all 847 cases</strong> trace directly to this batch.</p>
    `
  },
  {
    type: 'stats',
    values: [
      { val: '847', label: 'Total Cases', cls: '' },
      { val: '68%', label: 'Batch BR-2024-Q3', cls: 'red' },
      { val: 'Wk 38', label: 'Spike onset', cls: 'gold' },
      { val: '€2.3M', label: 'Est. recall cost', cls: 'teal' }
    ]
  },
  {
    type: 'chart',
    title: 'Brake Failure Cases by Calendar Week',
    chartType: 'bar',
    data: {
      labels: ['W33', 'W34', 'W35', 'W36', 'W37', 'W38', 'W39', 'W40', 'W41', 'W42', 'W43', 'W44', 'W45', 'W46'],
      datasets: [{
        label: 'Cases',
        data: [3, 5, 4, 6, 7, 24, 43, 71, 89, 112, 98, 76, 54, 31],
        backgroundColor: (ctx) => {
          const v = ctx.raw;
          if (v >= 70) return '#E84040';
          if (v >= 30) return '#E8A020';
          return '#0D9488';
        },
        borderRadius: 3,
        borderSkipped: false,
      }]
    },
    annotation: 'Batch BR-2024-Q3 shipped W37 → failures spike W38 with 90-day lag from cold season onset'
  },
  {
    type: 'text',
    content: `
      <p>The geographic distribution confirms the cold-climate hypothesis. <strong>81% of cases originate in markets with average temperatures below 5°C</strong> during the October–December period.</p>
    `
  },
  {
    type: 'charts-row',
    charts: [
      {
        title: 'Failure Share by Supplier Batch',
        chartType: 'doughnut',
        data: {
          labels: ['BR-2024-Q3 (Brembo)', 'BR-2024-Q2', 'BR-2024-Q1', 'Other suppliers'],
          datasets: [{
            data: [68, 18, 8, 6],
            backgroundColor: ['#E84040', '#E8A020', '#8BA4C0', '#DDE3EC'],
            borderWidth: 0,
            hoverOffset: 4
          }]
        }
      },
      {
        title: 'Cases by Market (Top 8)',
        chartType: 'bar',
        data: {
          labels: ['Germany', 'Norway', 'Sweden', 'Austria', 'Finland', 'Denmark', 'Poland', 'France'],
          datasets: [{
            label: 'Cases',
            data: [187, 134, 98, 76, 71, 54, 43, 21],
            backgroundColor: '#0D1F3C',
            borderRadius: 3,
            borderSkipped: false,
          }]
        },
        indexAxis: 'y'
      }
    ]
  },
  {
    type: 'text',
    content: `
      <div class="alert-box">
        <strong>⚠ Affected Part Numbers:</strong> The following brake pad part numbers are confirmed as defective and subject to recall recommendation.
      </div>
    `
  },
  {
    type: 'table',
    headers: ['Part Number', 'Description', 'Units Shipped', 'Cases Linked', 'Severity'],
    rows: [
      ['LB-URU-BP-4421-F', 'Front brake pad set, Urus SE', '2,847', '312', 'critical'],
      ['LB-URU-BP-4421-R', 'Rear brake pad set, Urus SE', '2,847', '198', 'critical'],
      ['LB-URU-BP-4418-F', 'Front brake pad set, Urus standard', '1,203', '87', 'medium'],
      ['LB-URU-BP-4418-R', 'Rear brake pad set, Urus standard', '1,203', '54', 'medium'],
      ['LB-URU-BC-2291', 'Brake caliper seal kit', '980', '21', 'low'],
    ]
  },
  {
    type: 'text',
    content: `
      <p style="margin-top:4px"><strong>Recommended action:</strong> Immediate recall of all Urus vehicles with VIN range <code style="background:#eef;padding:1px 5px;border-radius:3px;font-family:'DM Mono',monospace;font-size:12px">ZA9UU45C_RLA18800</code> through <code style="background:#eef;padding:1px 5px;border-radius:3px;font-family:'DM Mono',monospace;font-size:12px">ZA9UU45C_RLA21650</code>, covering approximately <strong>2,850 vehicles</strong> across 12 markets. Estimated recall cost: <strong>€2.3M</strong> including parts, labor, and dealer coordination.</p>
    `
  }
];

// ─── RENDER ENGINE ──────────────────────────────────────────────────────────

function renderPart(part, container) {
  switch (part.type) {
    case 'text': {
      const div = document.createElement('div');
      div.className = 'bubble-text';
      div.innerHTML = part.content;
      container.appendChild(div);
      break;
    }

    case 'stats': {
      const row = document.createElement('div');
      row.className = 'stats-row';
      part.values.forEach(s => {
        const cell = document.createElement('div');
        cell.className = 'stat-cell';
        cell.innerHTML = `
          <div class="stat-val ${s.cls}">${s.val}</div>
          <div class="stat-label">${s.label}</div>
        `;
        row.appendChild(cell);
      });
      container.appendChild(row);
      break;
    }

    case 'chart': {
      const block = document.createElement('div');
      block.className = 'chart-block';
      block.innerHTML = `<div class="chart-title">${part.title}</div>`;
      const wrap = document.createElement('div');
      wrap.className = 'chart-wrap';
      const canvas = document.createElement('canvas');
      wrap.appendChild(canvas);
      block.appendChild(wrap);
      if (part.annotation) {
        const ann = document.createElement('div');
        ann.style.cssText = 'font-size:11px;color:#6B7A8D;margin-top:8px;padding:0 2px;';
        ann.textContent = '↳ ' + part.annotation;
        block.appendChild(ann);
      }
      container.appendChild(block);

      new Chart(canvas, {
        type: part.chartType,
        data: part.data,
        options: {
          responsive: true, maintainAspectRatio: false,
          indexAxis: part.indexAxis || 'x',
          plugins: {
            legend: { display: false }, tooltip: {
              callbacks: {
                label: ctx => ` ${ctx.raw} cases`
              }
            }
          },
          scales: {
            x: { grid: { color: '#EEF1F5', drawBorder: false }, ticks: { color: '#6B7A8D', font: { size: 11, family: 'DM Sans' } } },
            y: { grid: { color: '#EEF1F5', drawBorder: false }, ticks: { color: '#6B7A8D', font: { size: 11, family: 'DM Sans' } }, beginAtZero: true }
          }
        }
      });
      break;
    }

    case 'charts-row': {
      const row = document.createElement('div');
      row.className = 'charts-row';
      part.charts.forEach(ch => {
        const block = document.createElement('div');
        block.className = 'chart-block';
        block.innerHTML = `<div class="chart-title">${ch.title}</div>`;
        const wrap = document.createElement('div');
        wrap.className = ch.chartType === 'doughnut' ? 'chart-wrap pie-wrap' : 'chart-wrap';
        const canvas = document.createElement('canvas');
        wrap.appendChild(canvas);
        block.appendChild(wrap);
        row.appendChild(block);

        const opts = {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: {
              display: ch.chartType === 'doughnut', position: 'right',
              labels: { font: { size: 11, family: 'DM Sans' }, color: '#6B7A8D', boxWidth: 10, padding: 10 }
            }
          }
        };
        if (ch.chartType !== 'doughnut') {
          opts.indexAxis = ch.indexAxis || 'y';
          opts.scales = {
            x: { grid: { color: '#EEF1F5' }, ticks: { color: '#6B7A8D', font: { size: 10, family: 'DM Sans' } } },
            y: { grid: { display: false }, ticks: { color: '#6B7A8D', font: { size: 10, family: 'DM Sans' } } }
          };
          opts.plugins.legend.display = false;
        }

        new Chart(canvas, { type: ch.chartType, data: ch.data, options: opts });
      });
      container.appendChild(row);
      break;
    }

    case 'table': {
      const block = document.createElement('div');
      const table = document.createElement('table');
      table.className = 'data-table';
      const thead = `<thead><tr>${part.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>`;
      const tbody = '<tbody>' + part.rows.map(row => {
        const sev = row[row.length - 1];
        const cells = row.slice(0, -1).map(c => `<td>${c}</td>`).join('');
        const sevCell = `<td><span class="badge ${sev}">${sev}</span></td>`;
        return `<tr>${cells}${sevCell}</tr>`;
      }).join('') + '</tbody>';
      table.innerHTML = thead + tbody;
      block.appendChild(table);
      container.appendChild(block);
      break;
    }
  }
}

// ─── ANIMATION ──────────────────────────────────────────────────────────────

async function animateResponse() {
  const msg = document.getElementById('aiMessage');
  const content = document.getElementById('aiContent');

  const typing = document.createElement('div');
  typing.className = 'typing-indicator';
  typing.innerHTML = `<span>Analyzing 847 cases</span><div class="dots"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>`;
  content.appendChild(typing);
  msg.style.display = 'flex';

  await sleep(1800);
  typing.remove();

  for (let i = 0; i < aiResponseParts.length; i++) {
    renderPart(aiResponseParts[i], content);
    scrollToBottom();
    await sleep(i === 0 ? 80 : 120);
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function scrollToBottom() {
  const area = document.getElementById('chatArea');
  area.scrollTop = area.scrollHeight;
}

function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  alert('In the live CIMS system, this would send your follow-up question with the same 847-case context to the model.');
}

document.getElementById('chatInput').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});

// Boot
renderCases();
window.addEventListener('load', () => setTimeout(animateResponse, 600));
