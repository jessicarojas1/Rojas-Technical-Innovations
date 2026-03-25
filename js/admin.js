/* ─── Admin Dashboard Manager ─── */
(function() {
  const ADMIN_PASS = 'RTI2024admin';
  const STORAGE_KEY = 'rti_submissions';
  const AUTH_KEY    = 'rti_admin_auth';

  document.addEventListener('DOMContentLoaded', function() {

    // Auth check
    const isAuthed = sessionStorage.getItem(AUTH_KEY) === 'true';
    if (isAuthed) showDashboard();

    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const pass = document.getElementById('adminPass').value;
        if (pass === ADMIN_PASS) {
          sessionStorage.setItem(AUTH_KEY, 'true');
          showDashboard();
        } else {
          const err = document.getElementById('loginError');
          if (err) {
            err.textContent = 'Incorrect password. Please try again.';
            err.style.display = 'block';
          }
          document.getElementById('adminPass').value = '';
        }
      });
    }

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function() {
        sessionStorage.removeItem(AUTH_KEY);
        document.getElementById('adminDashboard').style.display = 'none';
        document.getElementById('adminLogin').style.display = 'flex';
      });
    }

    // Tabs
    document.querySelectorAll('.admin-tab').forEach(tab => {
      tab.addEventListener('click', function() {
        const target = this.dataset.tab;
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
        this.classList.add('active');
        const content = document.getElementById(target);
        if (content) content.classList.add('active');
        // Re-render labor table when switching to it
        if (target === 'tabLabor') renderLaborTable();
      });
    });

    // Export/Print (submissions)
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function() {
        const data = getSubmissions();
        const rows = [
          ['Type','Name','Email','Phone','Subject/Consultation','Date','Status'],
          ...data.map(d => [
            d.type, d.name, d.email, d.phone || '',
            d.subject || d.consultationType || '',
            new Date(d.date).toLocaleDateString(),
            d.status
          ])
        ];
        downloadCSV(rows, `rti-submissions-${Date.now()}.csv`);
      });
    }

    // Clear demo data / add sample
    const seedBtn = document.getElementById('seedBtn');
    if (seedBtn) {
      seedBtn.addEventListener('click', seedDemoData);
    }

    // Clear all submissions
    const clearBtn = document.getElementById('clearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function() {
        if (confirm('Clear all submissions? This cannot be undone.')) {
          localStorage.removeItem(STORAGE_KEY);
          renderDashboard();
        }
      });
    }
  });

  function showDashboard() {
    const login = document.getElementById('adminLogin');
    const dash  = document.getElementById('adminDashboard');
    if (login) login.style.display = 'none';
    if (dash)  dash.style.display  = 'block';
    renderDashboard();
    renderLaborTable();
    updateLaborStats();
  }

  function getSubmissions() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  }

  function saveSubmissions(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function updateStatus(id, status) {
    const all = getSubmissions();
    const item = all.find(s => s.id === id);
    if (item) { item.status = status; saveSubmissions(all); renderDashboard(); }
  }

  function deleteSubmission(id) {
    const all = getSubmissions().filter(s => s.id !== id);
    saveSubmissions(all);
    renderDashboard();
  }

  function renderDashboard() {
    const all = getSubmissions();
    const contacts = all.filter(s => s.type === 'contact');
    const bookings = all.filter(s => s.type === 'booking');
    const pending  = all.filter(s => s.status === 'new');

    setText('statTotal',     all.length);
    setText('statBookings',  bookings.length);
    setText('statContacts',  contacts.length);
    setText('statPending',   pending.length);

    renderTable('bookingsTable', bookings, 'booking');
    renderTable('contactsTable', contacts, 'contact');
    renderTable('allTable', all, 'all');
  }

  function renderTable(tableId, data, type) {
    const wrap = document.getElementById(tableId);
    if (!wrap) return;

    if (data.length === 0) {
      wrap.innerHTML = `<div class="empty-state"><i class="fas fa-inbox"></i><p>No ${type === 'booking' ? 'booking requests' : type === 'contact' ? 'contact messages' : 'submissions'} yet.</p></div>`;
      return;
    }

    const isBooking = type === 'booking';
    const isAll     = type === 'all';

    const headers = isAll
      ? ['Type','Name','Email','Subject / Consultation','Date','Status','Actions']
      : isBooking
        ? ['Name','Email','Consultation Type','Preferred Date','Time','Status','Actions']
        : ['Name','Email','Subject','Service','Date','Status','Actions'];

    const rows = data.map(d => {
      const statusHtml = `<span class="status-pill status-${d.status}">${d.status.charAt(0).toUpperCase()+d.status.slice(1)}</span>`;
      const actions = `
        <button class="admin-action-btn" onclick="RTI.admin.updateStatus(${d.id},'reviewed')">Review</button>
        <button class="admin-action-btn" onclick="RTI.admin.updateStatus(${d.id},'confirmed')">Confirm</button>
        <button class="admin-action-btn" style="color:#ef4444" onclick="RTI.admin.deleteItem(${d.id})">Delete</button>
      `;
      if (isAll) {
        return `<tr>
          <td><span class="badge ${d.type==='booking'?'badge-blue':'badge-cyan'}">${d.type}</span></td>
          <td><strong>${esc(d.name)}</strong></td>
          <td>${esc(d.email)}</td>
          <td>${esc(d.subject || d.consultationType || '—')}</td>
          <td>${new Date(d.date).toLocaleDateString()}</td>
          <td>${statusHtml}</td>
          <td>${actions}</td>
        </tr>`;
      } else if (isBooking) {
        return `<tr>
          <td><strong>${esc(d.name)}</strong><br><small style="color:var(--text-muted)">${esc(d.email)}</small></td>
          <td>${esc(d.email)}</td>
          <td>${esc(d.consultationType || '—')}</td>
          <td>${d.preferredDate ? new Date(d.preferredDate+'T00:00:00').toLocaleDateString() : '—'}</td>
          <td>${esc(d.preferredTime || '—')}</td>
          <td>${statusHtml}</td>
          <td>${actions}</td>
        </tr>`;
      } else {
        return `<tr>
          <td><strong>${esc(d.name)}</strong></td>
          <td>${esc(d.email)}</td>
          <td>${esc(d.subject || '—')}</td>
          <td>${esc(d.service || '—')}</td>
          <td>${new Date(d.date).toLocaleDateString()}</td>
          <td>${statusHtml}</td>
          <td>${actions}</td>
        </tr>`;
      }
    }).join('');

    wrap.innerHTML = `
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }
  function esc(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function downloadCSV(rows, filename) {
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    a.click(); URL.revokeObjectURL(url);
  }

  function seedDemoData() {
    const demo = [
      { id: Date.now()-5000, type:'booking', name:'Michael Torres', email:'mtorres@example.com', phone:'555-0101',
        consultationType:'CMMC Level 2 Consulting', preferredDate: '2026-04-10', preferredTime:'10:00 AM',
        notes:'We are a small defense contractor needing CMMC compliance.', date: new Date(Date.now()-86400000).toISOString(), status:'new' },
      { id: Date.now()-4000, type:'contact', name:'Sarah Chen', email:'schen@techcorp.com', phone:'555-0202',
        subject:'Website Development Project', service:'Web & Application Development',
        message:'Looking for a developer to build a customer portal using PHP and JavaScript.', date: new Date(Date.now()-172800000).toISOString(), status:'reviewed' },
      { id: Date.now()-3000, type:'booking', name:'James Whitfield', email:'jwhitfield@gov.org', phone:'555-0303',
        consultationType:'Cybersecurity Assessment', preferredDate:'2026-04-08', preferredTime:'2:00 PM',
        notes:'We need a full security posture review.', date: new Date(Date.now()-259200000).toISOString(), status:'confirmed' },
      { id: Date.now()-2000, type:'contact', name:'Lisa Park', email:'lisa@startup.io', phone:'',
        subject:'Python Automation Script', service:'Python & Automation',
        message:'Need a Python script to automate our data pipeline.', date: new Date(Date.now()-345600000).toISOString(), status:'new' },
      { id: Date.now()-1000, type:'booking', name:'Robert Diaz', email:'rdiaz@dod-contractor.com', phone:'555-0505',
        consultationType:'CMMC Readiness Assessment', preferredDate:'2026-04-15', preferredTime:'9:00 AM',
        notes:'Starting our CMMC journey, need initial gap assessment.', date: new Date(Date.now()-432000000).toISOString(), status:'new' },
    ];
    const existing = getSubmissions();
    saveSubmissions([...demo, ...existing]);
    renderDashboard();
    if (window.RTI && window.RTI.toast) RTI.toast('Demo Data Loaded', '5 sample submissions added.', 'success');
  }

  // Expose
  window.RTI = window.RTI || {};
  window.RTI.admin = { updateStatus, deleteItem: deleteSubmission };

})();


/* ─── Labor / Time Tracking Module ─── */
(function() {
  const LABOR_KEY = 'rti_labor';
  let editingId    = null;  // tracks which entry is being edited (null = new)
  let filterClient = '';
  let filterStatus = '';

  // ── Storage helpers ────────────────────────────────────────────
  function getLaborEntries() {
    return JSON.parse(localStorage.getItem(LABOR_KEY) || '[]');
  }
  function saveLaborEntries(data) {
    localStorage.setItem(LABOR_KEY, JSON.stringify(data));
  }

  // ── Unique clients list for datalist ──────────────────────────
  function getClientList() {
    const entries = getLaborEntries();
    const set = new Set(entries.map(e => e.client).filter(Boolean));
    return Array.from(set).sort();
  }

  // ── Calculate total from form values ─────────────────────────
  function calcTotal(billingType, hours, rate, flat) {
    if (billingType === 'flat') return parseFloat(flat) || 0;
    return (parseFloat(hours) || 0) * (parseFloat(rate) || 0);
  }

  // ── Stats: total hours, billed amounts ───────────────────────
  function getLaborStats() {
    const entries = getLaborEntries();
    const totalHours   = entries.reduce((s, e) => s + (parseFloat(e.hours) || 0), 0);
    const totalRevenue = entries.reduce((s, e) => s + (e.total || 0), 0);
    const totalPaid    = entries.filter(e => e.status === 'paid').reduce((s, e) => s + (e.total || 0), 0);
    const totalBilled  = entries.filter(e => e.status === 'billed').reduce((s, e) => s + (e.total || 0), 0);
    const totalDraft   = entries.filter(e => e.status === 'draft').reduce((s, e) => s + (e.total || 0), 0);
    return { count: entries.length, totalHours, totalRevenue, totalPaid, totalBilled, totalDraft };
  }

  // ── Update sidebar stat card ──────────────────────────────────
  function updateLaborStats() {
    const s = getLaborStats();
    const fmt = v => '$' + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const fmtH = v => v % 1 === 0 ? v + 'h' : v.toFixed(1) + 'h';

    setText('laborStatEntries', s.count);
    setText('laborStatHours',   fmtH(s.totalHours));
    setText('laborStatRevenue', fmt(s.totalRevenue));
    setText('laborStatPaid',    fmt(s.totalPaid));

    // Tab badge
    const badge = document.getElementById('laborTabBadge');
    if (badge) badge.textContent = s.count > 0 ? s.count : '';
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  // ── Populate the log form (for editing) ─────────────────────
  function populateForm(entry) {
    editingId = entry.id;
    document.getElementById('laborClient').value      = entry.client || '';
    document.getElementById('laborProject').value     = entry.project || '';
    document.getElementById('laborDate').value        = entry.date || '';
    document.getElementById('laborNotes').value       = entry.notes || '';
    document.getElementById('laborRate').value        = entry.rate || '';
    document.getElementById('laborHours').value       = entry.hours || '';
    document.getElementById('laborFlat').value        = entry.flatAmount || '';

    const billingType = entry.billingType || 'hourly';
    document.querySelectorAll('.billing-toggle-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.type === billingType);
    });
    document.getElementById('laborHiddenType').value = billingType;
    toggleBillingFields(billingType);
    updateCalcTotal();

    // Update submit button
    const submitBtn = document.getElementById('laborSubmitBtn');
    if (submitBtn) { submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Entry'; submitBtn.classList.add('editing'); }

    // Open the form panel if collapsed
    const panel = document.getElementById('laborFormPanel');
    if (panel) panel.classList.add('open');
    const chevron = document.getElementById('laborFormChevron');
    if (chevron) chevron.style.transform = 'rotate(180deg)';

    // Scroll to form
    document.getElementById('laborFormPanel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function resetForm() {
    editingId = null;
    const form = document.getElementById('laborForm');
    if (form) form.reset();
    document.getElementById('laborHiddenType').value = 'hourly';
    document.querySelectorAll('.billing-toggle-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.type === 'hourly');
    });
    toggleBillingFields('hourly');
    updateCalcTotal();
    const today = new Date().toISOString().split('T')[0];
    const dateEl = document.getElementById('laborDate');
    if (dateEl) dateEl.value = today;
    const submitBtn = document.getElementById('laborSubmitBtn');
    if (submitBtn) { submitBtn.innerHTML = '<i class="fas fa-plus"></i> Log Work Entry'; submitBtn.classList.remove('editing'); }
  }

  function toggleBillingFields(type) {
    const hourlyFields = document.getElementById('hourlyFields');
    const flatFields   = document.getElementById('flatFields');
    if (hourlyFields) hourlyFields.style.display = type === 'hourly' ? '' : 'none';
    if (flatFields)   flatFields.style.display   = type === 'flat'   ? '' : 'none';
  }

  function updateCalcTotal() {
    const type  = document.getElementById('laborHiddenType')?.value || 'hourly';
    const hours = parseFloat(document.getElementById('laborHours')?.value) || 0;
    const rate  = parseFloat(document.getElementById('laborRate')?.value) || 0;
    const flat  = parseFloat(document.getElementById('laborFlat')?.value) || 0;
    const total = calcTotal(type, hours, rate, flat);
    const el = document.getElementById('laborCalcTotal');
    if (el) el.textContent = '$' + total.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // ── Render the labor table ─────────────────────────────────────
  function renderLaborTable() {
    updateLaborStats();
    refreshClientDatalist();

    let entries = getLaborEntries();

    // Apply filters
    if (filterClient) entries = entries.filter(e => e.client === filterClient);
    if (filterStatus) entries = entries.filter(e => e.status === filterStatus);

    // Sort newest first
    entries.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    const wrap = document.getElementById('laborTable');
    if (!wrap) return;

    if (entries.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-clock"></i>
          <p>${filterClient || filterStatus ? 'No entries match the current filters.' : 'No labor entries yet. Log your first work entry above.'}</p>
        </div>`;
      return;
    }

    const fmt = v => '$' + (v||0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const statusColors = { draft: 'badge-gray', billed: 'badge-blue', paid: 'badge-green' };

    const rows = entries.map(e => {
      const statusClass = statusColors[e.status] || 'badge-gray';
      const nextStatus = e.status === 'draft' ? 'billed' : e.status === 'billed' ? 'paid' : 'draft';
      const nextLabel  = e.status === 'draft' ? 'Mark Billed' : e.status === 'billed' ? 'Mark Paid' : 'Reset Draft';
      const hoursCell  = e.billingType === 'flat' ? '<span style="color:var(--text-3)">Flat fee</span>' : (e.hours ? e.hours + 'h' : '—');
      const rateCell   = e.billingType === 'flat' ? '<span style="color:var(--text-3)">—</span>' : (e.rate ? '$' + e.rate + '/hr' : '—');
      const dateStr    = e.date ? new Date(e.date + 'T00:00:00').toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '—';

      return `<tr>
        <td style="white-space:nowrap">
          <div style="font-size:12px;font-weight:700;font-family:'Syne',sans-serif;color:var(--text-1)">${dateStr}</div>
        </td>
        <td>
          <div style="font-weight:700;font-family:'Syne',sans-serif;font-size:13px">${esc(e.client)}</div>
        </td>
        <td>
          <div style="font-size:13px;color:var(--text-2)">${esc(e.project)}</div>
          ${e.notes ? `<div style="font-size:11px;color:var(--text-3);margin-top:3px;font-style:italic">${esc(e.notes)}</div>` : ''}
        </td>
        <td style="text-align:center">${hoursCell}</td>
        <td style="text-align:center">${rateCell}</td>
        <td style="text-align:right;font-family:'Space Mono',monospace;font-weight:700;color:var(--blue);white-space:nowrap">${fmt(e.total)}</td>
        <td style="text-align:center">
          <span class="badge ${statusClass}" style="cursor:pointer;text-transform:capitalize" title="Click to advance status" onclick="RTI.labor.cycleStatus(${e.id})">${e.status}</span>
        </td>
        <td style="white-space:nowrap">
          <button class="admin-action-btn" title="Edit entry" onclick="RTI.labor.editEntry(${e.id})"><i class="fas fa-pen" style="margin-right:4px"></i>Edit</button>
          <button class="admin-action-btn" title="${nextLabel}" onclick="RTI.labor.cycleStatus(${e.id})" style="color:var(--cyan)">${nextLabel}</button>
          <button class="admin-action-btn" title="Delete entry" onclick="RTI.labor.deleteEntry(${e.id})" style="color:#ef4444"><i class="fas fa-trash"></i></button>
        </td>
      </tr>`;
    }).join('');

    // Totals row
    const allFiltered = getLaborEntries().filter(e =>
      (!filterClient || e.client === filterClient) &&
      (!filterStatus || e.status === filterStatus)
    );
    const totalHoursFiltered = allFiltered.filter(e => e.billingType !== 'flat').reduce((s, e) => s + (parseFloat(e.hours) || 0), 0);
    const totalAmtFiltered   = allFiltered.reduce((s, e) => s + (e.total || 0), 0);
    const hoursLabel = totalHoursFiltered > 0 ? totalHoursFiltered.toFixed(1) + 'h total' : '';

    wrap.innerHTML = `
      <div class="admin-table-wrap">
        <table class="admin-table labor-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Client</th>
              <th>Work / Project</th>
              <th style="text-align:center">Hours</th>
              <th style="text-align:center">Rate</th>
              <th style="text-align:right">Total</th>
              <th style="text-align:center">Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot>
            <tr style="border-top:2px solid var(--border-brand)">
              <td colspan="3" style="font-family:'Syne',sans-serif;font-size:12px;font-weight:700;color:var(--text-3);padding-top:12px">${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}${filterClient || filterStatus ? ' (filtered)' : ''}</td>
              <td style="text-align:center;font-family:'Space Mono',monospace;font-size:12px;color:var(--text-2);padding-top:12px">${hoursLabel}</td>
              <td></td>
              <td style="text-align:right;font-family:'Space Mono',monospace;font-weight:700;font-size:14px;color:var(--blue);padding-top:12px">${fmt(totalAmtFiltered)}</td>
              <td colspan="2"></td>
            </tr>
          </tfoot>
        </table>
      </div>`;
  }

  // ── Refresh client datalist ────────────────────────────────────
  function refreshClientDatalist() {
    const dl = document.getElementById('clientDatalist');
    if (!dl) return;
    dl.innerHTML = getClientList().map(c => `<option value="${esc(c)}">`).join('');

    // Also refresh filter dropdown
    const filterSel = document.getElementById('laborFilterClient');
    if (filterSel) {
      const prev = filterSel.value;
      filterSel.innerHTML = '<option value="">All Clients</option>' +
        getClientList().map(c => `<option value="${esc(c)}"${c === prev ? ' selected' : ''}>${esc(c)}</option>`).join('');
    }
  }

  // ── Cycle status (draft → billed → paid → draft) ──────────────
  function cycleStatus(id) {
    const entries = getLaborEntries();
    const entry = entries.find(e => e.id === id);
    if (!entry) return;
    const cycle = { draft: 'billed', billed: 'paid', paid: 'draft' };
    entry.status = cycle[entry.status] || 'draft';
    saveLaborEntries(entries);
    renderLaborTable();
    if (window.RTI && RTI.toast) {
      const labels = { billed: 'Marked as Billed', paid: 'Marked as Paid', draft: 'Reset to Draft' };
      RTI.toast('Status Updated', labels[entry.status] || entry.status, 'success');
    }
  }

  // ── Delete entry ───────────────────────────────────────────────
  function deleteEntry(id) {
    if (!confirm('Delete this labor entry? This cannot be undone.')) return;
    const updated = getLaborEntries().filter(e => e.id !== id);
    saveLaborEntries(updated);
    if (editingId === id) resetForm();
    renderLaborTable();
    if (window.RTI && RTI.toast) RTI.toast('Entry Deleted', 'Labor entry removed.', 'error');
  }

  // ── Edit entry ────────────────────────────────────────────────
  function editEntry(id) {
    const entry = getLaborEntries().find(e => e.id === id);
    if (entry) populateForm(entry);
  }

  // ── Export labor CSV ──────────────────────────────────────────
  function exportLaborCSV() {
    const entries = getLaborEntries();
    if (!entries.length) { alert('No labor entries to export.'); return; }
    const fmt = v => '$' + (v||0).toFixed(2);
    const rows = [
      ['Date','Client','Work / Project','Billing Type','Hours','Rate ($/hr)','Flat Amount','Total','Status','Notes'],
      ...entries.sort((a,b) => (b.date||'').localeCompare(a.date||'')).map(e => [
        e.date || '',
        e.client || '',
        e.project || '',
        e.billingType || 'hourly',
        e.billingType === 'flat' ? '' : (e.hours || ''),
        e.billingType === 'flat' ? '' : (e.rate ? '$' + e.rate : ''),
        e.billingType === 'flat' ? fmt(e.flatAmount) : '',
        fmt(e.total),
        e.status || '',
        e.notes || ''
      ])
    ];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `rti-labor-${new Date().toISOString().split('T')[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
  }

  function esc(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  // ── Init: wire up form + filters ──────────────────────────────
  document.addEventListener('DOMContentLoaded', function() {

    // Form panel toggle
    const formToggle = document.getElementById('laborFormToggle');
    const formPanel  = document.getElementById('laborFormPanel');
    const chevron    = document.getElementById('laborFormChevron');
    if (formToggle && formPanel) {
      formToggle.addEventListener('click', function() {
        formPanel.classList.toggle('open');
        if (chevron) chevron.style.transform = formPanel.classList.contains('open') ? 'rotate(180deg)' : '';
      });
    }

    // Billing type toggle buttons
    document.querySelectorAll('.billing-toggle-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const type = this.dataset.type;
        document.querySelectorAll('.billing-toggle-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        document.getElementById('laborHiddenType').value = type;
        toggleBillingFields(type);
        updateCalcTotal();
      });
    });

    // Live total calculation
    ['laborHours','laborRate','laborFlat'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', updateCalcTotal);
    });

    // Set today's date as default
    const dateEl = document.getElementById('laborDate');
    if (dateEl && !dateEl.value) dateEl.value = new Date().toISOString().split('T')[0];

    // Form submit
    const laborForm = document.getElementById('laborForm');
    if (laborForm) {
      laborForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const billingType = document.getElementById('laborHiddenType').value;
        const hours    = parseFloat(document.getElementById('laborHours').value) || 0;
        const rate     = parseFloat(document.getElementById('laborRate').value) || 0;
        const flat     = parseFloat(document.getElementById('laborFlat').value) || 0;
        const total    = calcTotal(billingType, hours, rate, flat);
        const client   = document.getElementById('laborClient').value.trim();
        const project  = document.getElementById('laborProject').value.trim();
        const date     = document.getElementById('laborDate').value;
        const notes    = document.getElementById('laborNotes').value.trim();

        // Validation
        if (!client) { alert('Please enter a client name.'); return; }
        if (!project){ alert('Please enter a work description.'); return; }
        if (!date)   { alert('Please select a date.'); return; }
        if (billingType === 'hourly' && hours <= 0) { alert('Please enter hours worked.'); return; }
        if (billingType === 'flat' && flat <= 0)    { alert('Please enter a flat fee amount.'); return; }

        const entries = getLaborEntries();

        if (editingId !== null) {
          // Update existing
          const idx = entries.findIndex(e => e.id === editingId);
          if (idx !== -1) {
            entries[idx] = { ...entries[idx], client, project, date, billingType, hours, rate, flatAmount: flat, total, notes };
            saveLaborEntries(entries);
            if (window.RTI && RTI.toast) RTI.toast('Entry Updated', `${client} — $${total.toFixed(2)}`, 'success');
          }
        } else {
          // New entry
          const entry = {
            id: Date.now(),
            client, project, date, billingType,
            hours: billingType === 'hourly' ? hours : 0,
            rate:  billingType === 'hourly' ? rate  : 0,
            flatAmount: billingType === 'flat' ? flat : 0,
            total,
            notes,
            status: 'draft',
            createdAt: new Date().toISOString()
          };
          entries.unshift(entry);
          saveLaborEntries(entries);
          if (window.RTI && RTI.toast) RTI.toast('Work Logged', `${client} — $${total.toFixed(2)} added.`, 'success');
        }

        resetForm();
        renderLaborTable();
      });
    }

    // Cancel/reset edit
    const cancelBtn = document.getElementById('laborCancelBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', resetForm);

    // Export CSV button
    const exportLabor = document.getElementById('exportLaborBtn');
    if (exportLabor) exportLabor.addEventListener('click', exportLaborCSV);

    // Clear all labor
    const clearLabor = document.getElementById('clearLaborBtn');
    if (clearLabor) {
      clearLabor.addEventListener('click', function() {
        if (confirm('Delete ALL labor entries? This cannot be undone.')) {
          localStorage.removeItem(LABOR_KEY);
          resetForm();
          renderLaborTable();
          if (window.RTI && RTI.toast) RTI.toast('Labor Cleared', 'All labor entries removed.', 'error');
        }
      });
    }

    // Filter: client
    const fClient = document.getElementById('laborFilterClient');
    if (fClient) fClient.addEventListener('change', function() { filterClient = this.value; renderLaborTable(); });

    // Filter: status
    const fStatus = document.getElementById('laborFilterStatus');
    if (fStatus) fStatus.addEventListener('change', function() { filterStatus = this.value; renderLaborTable(); });

    // Initial render (if dashboard is already showing)
    if (sessionStorage.getItem('rti_admin_auth') === 'true') {
      renderLaborTable();
      updateLaborStats();
    }
  });

  // Expose
  window.RTI = window.RTI || {};
  window.RTI.labor = { renderLaborTable, updateLaborStats, cycleStatus, deleteEntry, editEntry, exportLaborCSV };

})();
