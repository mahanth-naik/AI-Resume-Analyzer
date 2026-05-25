const apiBase = window.location.origin;
const tokenKey = 'resumeAnalyzerToken';
const userKey = 'resumeAnalyzerUser';
let activeResumeFile = null;
let analysesCache = [];
let isAnalyzing = false;
let runBtnOriginalHtml = null;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['application/pdf'];

const selectors = {
  authCard: document.getElementById('auth-card'),
  dashboardShell: document.getElementById('dashboard-shell'),
  loginForm: document.getElementById('login-form'),
  registerForm: document.getElementById('register-form'),
  tabLogin: document.getElementById('tab-login'),
  tabRegister: document.getElementById('tab-register'),
  authMessage: document.getElementById('auth-message'),
  themeToggle: document.getElementById('theme-toggle'),
  navButtons: document.querySelectorAll('.nav-button'),
  views: document.querySelectorAll('.dashboard-view'),
  welcome: document.getElementById('dashboard-welcome'),
  overviewScore: document.getElementById('overview-score'),
  overviewStrength: document.getElementById('overview-strength'),
  overviewCount: document.getElementById('overview-count'),
  uploadArea: document.getElementById('upload-area'),
  resumeInput: document.getElementById('resume-input'),
  selectedFileName: document.getElementById('selected-file-name'),
  uploadSuccessIndicator: document.getElementById('upload-success-indicator'),
  jobDescription: document.getElementById('job-description'),
  runAnalysisBtn: document.getElementById('run-analysis-btn'),
  analysisMessage: document.getElementById('analysis-message'),
  analysisResults: document.getElementById('analysis-results'),
  scoreBar: document.getElementById('score-bar'),
  scoreLabel: document.getElementById('score-label'),
  matchBar: document.getElementById('match-bar'),
  matchLabel: document.getElementById('match-label'),
  strengthBar: document.getElementById('strength-bar'),
  strengthLabel: document.getElementById('strength-label'),
  matchedList: document.getElementById('matched-list'),
  missingList: document.getElementById('missing-list'),
  suggestionsText: document.getElementById('suggestions-text'),
  latestScore: document.getElementById('latest-score'),
  statTotalAnalyses: document.getElementById('stat-total-analyses'),
  statHighestScore: document.getElementById('stat-highest-score'),
  statAverageScore: document.getElementById('stat-average-score'),
  statLatestResume: document.getElementById('stat-latest-resume'),
  historyList: document.getElementById('history-list'),
  historySearch: document.getElementById('history-search'),
  profileName: document.getElementById('profile-name'),
  profileEmail: document.getElementById('profile-email'),
  profileJoined: document.getElementById('profile-joined'),
  profileTotalAnalyses: document.getElementById('profile-total-analyses'),
  profileHighestScore: document.getElementById('profile-highest-score'),
  logoutBtn: document.getElementById('logout-btn'),
};

function safeSetText(target, message) {
  if (target) {
    target.textContent = message;
  }
}

function safeSetStyleColor(target, color) {
  if (target && target.style) {
    target.style.color = color;
  }
}

function safeSetHTML(target, html) {
  if (target) {
    target.innerHTML = html;
  }
}

function cleanFilename(name) {
  if (!name) return 'Unknown resume';
  return String(name).replace(/^(?:\d{4}-\d{2}-\d{2}[T_\-:\d]*|T?\d{8,14}|\d{10,})[_\s\-\.]*/,'');
}

function safeToggleClass(target, className, condition) {
  if (target && target.classList) {
    target.classList.toggle(className, condition);
  }
}

function safeAddClass(target, className) {
  if (target && target.classList) {
    target.classList.add(className);
  }
}

function safeRemoveClass(target, className) {
  if (target && target.classList) {
    target.classList.remove(className);
  }
}

function safeGetValue(id) {
  const element = document.getElementById(id);
  return element ? element.value : '';
}

function setMessage(target, message, isError = false) {
  safeSetText(target, message);
  safeSetStyleColor(target, isError ? '#f87171' : '#facc15');
}

function updateUploadIndicator(status, fileName) {
  // status: 'clear' | 'selected' | 'uploaded' | 'error'
  const el = selectors.uploadSuccessIndicator;
  if (!el) return;
  el.classList.remove('uploaded', 'hidden');
  if (status === 'clear') {
    el.classList.add('hidden');
    safeSetText(selectors.selectedFileName, fileName || 'No file selected');
    return;
  }
  if (status === 'selected') {
    el.classList.remove('hidden');
    el.classList.remove('uploaded');
    el.textContent = '✔ Selected';
    safeSetText(selectors.selectedFileName, fileName || '');
    return;
  }
  if (status === 'uploaded') {
    el.classList.add('uploaded');
    el.classList.remove('hidden');
    el.textContent = '✔ Uploaded';
    safeSetText(selectors.selectedFileName, fileName || '');
    return;
  }
  if (status === 'error') {
    el.classList.add('hidden');
    safeSetText(selectors.selectedFileName, fileName || '');
  }
}

function validateFile(file) {
  if (!file) return { ok: false, reason: 'No file provided' };
  if (!ALLOWED_TYPES.includes(file.type)) return { ok: false, reason: 'Invalid file type' };
  if (file.size > MAX_FILE_SIZE) return { ok: false, reason: 'File too large' };
  return { ok: true };
}

function handleSelectedFile(file) {
  const res = validateFile(file);
  if (!res.ok) {
    if (res.reason === 'Invalid file type') {
      setMessage(selectors.analysisMessage, 'Invalid file type — please upload a PDF.', true);
    } else if (res.reason === 'File too large') {
      setMessage(selectors.analysisMessage, 'File too large — maximum 5MB allowed.', true);
    } else {
      setMessage(selectors.analysisMessage, 'Invalid file selected.', true);
    }
    activeResumeFile = null;
    updateUploadIndicator('error', file?.name);
    return false;
  }

  activeResumeFile = file;
  setMessage(selectors.analysisMessage, `Selected ${file.name}`);
  updateUploadIndicator('selected', file.name);
  return true;
}

function toggleView(viewId) {
  selectors.views.forEach((view) => safeToggleClass(view, 'hidden', view.id !== viewId));
  selectors.navButtons.forEach((button) => {
    safeToggleClass(button, 'active', button.dataset.view === viewId);
  });
}

function getAuthHeaders() {
  const token = localStorage.getItem(tokenKey);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function saveAuth(data) {
  localStorage.setItem(tokenKey, data.access_token);
  localStorage.setItem(userKey, JSON.stringify(data.user));
}

function clearAuth() {
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(userKey);
}

function showDashboard() {
  safeAddClass(selectors.authCard, 'hidden');
  safeRemoveClass(selectors.dashboardShell, 'hidden');
  const user = JSON.parse(localStorage.getItem(userKey) || '{}');
  safeSetText(selectors.welcome, `Welcome back, ${user.name || 'Professional'}`);
  safeSetText(selectors.profileName, user.name || '—');
  safeSetText(selectors.profileEmail, user.email || '—');
  safeSetText(selectors.profileJoined, new Date().toLocaleDateString());
  loadHistory();
}

async function callApi(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...getAuthHeaders(), ...(options.headers || {}) };
  const response = await fetch(`${apiBase}${path}`, { ...options, headers });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Server error');
  }
  return response.json();
}

async function handleLogin(event) {
  event.preventDefault();
  setMessage(selectors.authMessage, 'Signing in...');
  try {
    const data = await callApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: safeGetValue('login-email'),
        password: safeGetValue('login-password'),
      }),
    });
    saveAuth(data);
    setMessage(selectors.authMessage, 'Login successful!');
    showDashboard();
  } catch (error) {
    setMessage(selectors.authMessage, error.message, true);
  }
}

async function handleRegister(event) {
  event.preventDefault();
  setMessage(selectors.authMessage, 'Creating your account...');
  try {
    const data = await callApi('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: safeGetValue('register-name'),
        email: safeGetValue('register-email'),
        password: safeGetValue('register-password'),
      }),
    });
    saveAuth(data);
    setMessage(selectors.authMessage, 'Account created successfully!');
    showDashboard();
  } catch (error) {
    setMessage(selectors.authMessage, error.message, true);
  }
}

function updateProgress(element, label, value) {
  if (element && element.style) {
    element.style.width = `${Math.max(0, Math.min(100, value))}%`;
  }
  safeSetText(label, `${value}%`);
}

function renderAnalysis(result) {
  safeRemoveClass(selectors.analysisResults, 'hidden');
  safeSetText(selectors.scoreLabel, `${result.atsScore}`);
  safeSetText(selectors.matchLabel, `${(result.matchedSkills || []).length} matched`);
  safeSetText(selectors.strengthLabel, `${Math.min(100, Math.max(0, result.atsScore))}%`);
  updateProgress(selectors.scoreBar, selectors.scoreLabel, result.atsScore);
  updateProgress(
    selectors.matchBar,
    selectors.matchLabel,
    Math.round(((result.matchedSkills || []).length / ((result.matchedSkills || []).length + (result.missingSkills || []).length || 1)) * 100),
  );
  updateProgress(selectors.strengthBar, selectors.strengthLabel, Math.min(100, result.atsScore));

  safeSetHTML(
    selectors.matchedList,
    (result.matchedSkills || []).length
      ? (result.matchedSkills || []).map((skill) => `<li>${skill}</li>`).join('')
      : '<li>No matched skills found yet.</li>',
  );
  safeSetHTML(
    selectors.missingList,
    (result.missingSkills || []).length
      ? (result.missingSkills || []).map((skill) => `<li>${skill}</li>`).join('')
      : '<li>Resume already matches all identified keywords.</li>',
  );
  safeSetText(selectors.suggestionsText, result.suggestions || '');
  safeSetText(selectors.overviewScore, `${result.atsScore}%`);
  safeSetText(selectors.overviewStrength, `${Math.min(100, result.atsScore)}%`);
}

async function runAnalysis() {
  if (isAnalyzing) return;
  if (!activeResumeFile) {
    setMessage(selectors.analysisMessage, 'Please upload a resume PDF before analyzing.', true);
    return;
  }
  const descriptionValue = selectors.jobDescription?.value?.trim ? selectors.jobDescription.value.trim() : '';
  if (!descriptionValue) {
    setMessage(selectors.analysisMessage, 'Please add a job description.', true);
    return;
  }

  // disable analyze button and show loading state
  isAnalyzing = true;
  if (selectors.runAnalysisBtn) {
    if (runBtnOriginalHtml === null) runBtnOriginalHtml = selectors.runAnalysisBtn.innerHTML;
    selectors.runAnalysisBtn.disabled = true;
    selectors.runAnalysisBtn.classList.add('disabled');
    selectors.runAnalysisBtn.innerHTML = `<span class="spinner small"></span>Analyzing Resume...`;
  }
  setMessage(selectors.analysisMessage, 'Uploading resume and analyzing...', false);
  try {
    const uploadData = new FormData();
    uploadData.append('resume', activeResumeFile);
    console.log('[runAnalysis] Uploading resume:', activeResumeFile.name);
    const uploadResp = await fetch(`${apiBase}/resume/upload`, {
      method: 'POST',
      body: uploadData,
      headers: getAuthHeaders(),
    });

    if (!uploadResp.ok) {
      const err = await uploadResp.json().catch(() => ({}));
      console.error('[runAnalysis] Upload failed:', err);
      setMessage(selectors.analysisMessage, err.message || 'Upload failed', true);
      return;
    }

    const uploadJson = await uploadResp.json();
    console.log('[runAnalysis] Upload response:', uploadJson);

    // Indicate upload success in UI
    updateUploadIndicator('uploaded', activeResumeFile?.name);

    const resumeObj = uploadJson && uploadJson.resume;
    if (!resumeObj || !resumeObj.id) {
      console.error('[runAnalysis] Resume object missing in upload response', uploadJson);
      setMessage(selectors.analysisMessage, 'Failed to retrieve uploaded resume ID.', true);
      return;
    }

    const resumeId = resumeObj.id;
    console.log('[runAnalysis] Using resumeId for analysis:', resumeId);

    const analysisResult = await callApi('/analysis/run', {
      method: 'POST',
      body: JSON.stringify({ resumeId, jobDescription: descriptionValue }),
    });

    console.log('[runAnalysis] Analysis result:', analysisResult);
    renderAnalysis(analysisResult);
    setMessage(selectors.analysisMessage, 'ATS analysis complete!', false);
    try {
      // Refresh history and dashboard stats from server to reflect saved analysis
      await loadHistory(true);
    } catch (e) {
      // non-fatal: keep showing the local analysis result
      console.warn('[runAnalysis] Failed to refresh history after analysis', e);
    }
  } catch (error) {
    console.error('[runAnalysis] Unexpected error:', error);
    setMessage(selectors.analysisMessage, error.message || 'Analysis failed', true);
  }
  finally {
    isAnalyzing = false;
    if (selectors.runAnalysisBtn) {
      selectors.runAnalysisBtn.disabled = false;
      selectors.runAnalysisBtn.classList.remove('disabled');
      selectors.runAnalysisBtn.innerHTML = runBtnOriginalHtml || 'Analyze Resume';
    }
  }
}

function buildHistoryCard(item, idx) {
  const resumeFilename = cleanFilename(item?.resume?.filename || 'Unknown resume');
  const matchedSkills = Array.isArray(item?.matchedSkills) ? item.matchedSkills : [];
  const missingSkills = Array.isArray(item?.missingSkills) ? item.missingSkills : [];
  const createdAt = item?.createdAt ? new Date(item.createdAt).toLocaleString() : 'Unknown date';
  const totalKeywords = matchedSkills.length + missingSkills.length || 1;
  const matchAccuracy = Math.round((matchedSkills.length / totalKeywords) * 100);

  const missingCount = missingSkills.length;
  const missingHtml = missingCount
    ? missingSkills.map((s) => `<span class="skill-pill">${s}</span>`).join(' ')
    : '<span class="no-missing">None</span>';

  return `
    <div class="history-card modern" onclick="openHistoryModal(${idx})" role="button" tabindex="0">
      <div class="history-head">
        <div class="resume-title">${resumeFilename}</div>
        <div class="badges">
          <span class="badge ats-badge">ATS ${item?.atsScore ?? 0}%</span>
          <span class="badge missing-badge">Missing ${missingCount}</span>
        </div>
      </div>

      <div class="history-meta">
        <div class="meta-left">Match Accuracy: <strong>${matchAccuracy}%</strong></div>
        <div class="meta-right">Uploaded: <span class="upload-date">${createdAt}</span></div>
      </div>

      <div class="history-body">
        <div class="missing-label">Missing Skills</div>
        <div class="missing-list">${missingHtml}</div>
      </div>
    </div>
  `;
}

// Open modal by index in analysesCache (exposed globally for inline handlers)
window.openHistoryModal = function (index) {
  const item = analysesCache[index];
  if (!item) return;
  showAnalysisModal(item);
};

function showAnalysisModal(item) {
  // Create backdrop
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  // Modal container
  const modal = document.createElement('div');
  modal.className = 'modal-panel';

  // Header
  const header = document.createElement('div');
  header.className = 'modal-header';
  const title = document.createElement('div');
  title.className = 'modal-title';
  title.textContent = cleanFilename(item?.resume?.filename);
  const closeBtn = document.createElement('button');
  closeBtn.className = 'modal-close';
  closeBtn.innerHTML = '✕';
  closeBtn.addEventListener('click', closeModal);
  header.appendChild(title);
  header.appendChild(closeBtn);

  // Body
  const body = document.createElement('div');
  body.className = 'modal-body';

  const ats = document.createElement('div');
  ats.className = 'modal-row';
  ats.innerHTML = `<strong>ATS Score:</strong> <span class="badge ats-badge">${item?.atsScore ?? 0}%</span>`;

  const match = document.createElement('div');
  match.className = 'modal-row';
  const matchedSkills = Array.isArray(item?.matchedSkills) ? item.matchedSkills : [];
  const missingSkills = Array.isArray(item?.missingSkills) ? item.missingSkills : [];
  const totalKeywords = matchedSkills.length + missingSkills.length || 1;
  const matchAccuracy = Math.round((matchedSkills.length / totalKeywords) * 100);
  match.innerHTML = `<strong>Match Accuracy:</strong> <span>${matchAccuracy}%</span>`;

  const matchedBlock = document.createElement('div');
  matchedBlock.className = 'modal-section';
  matchedBlock.innerHTML = '<h4>Matched Skills</h4>';
  const matchedList = document.createElement('div');
  matchedList.className = 'skill-list';
  matchedList.innerHTML = matchedSkills.length ? matchedSkills.map(s => `<span class="skill-pill">${s}</span>`).join(' ') : '<div class="no-missing">None</div>';
  matchedBlock.appendChild(matchedList);

  const missingBlock = document.createElement('div');
  missingBlock.className = 'modal-section';
  missingBlock.innerHTML = '<h4>Missing Skills</h4>';
  const missingList = document.createElement('div');
  missingList.className = 'skill-list';
  missingList.innerHTML = missingSkills.length ? missingSkills.map(s => `<span class="skill-pill">${s}</span>`).join(' ') : '<div class="no-missing">None</div>';
  missingBlock.appendChild(missingList);

  const uploaded = document.createElement('div');
  uploaded.className = 'modal-row muted';
  uploaded.textContent = `Uploaded: ${item?.createdAt ? new Date(item.createdAt).toLocaleString() : 'Unknown date'}`;

  body.appendChild(ats);
  body.appendChild(match);
  body.appendChild(matchedBlock);
  body.appendChild(missingBlock);
  body.appendChild(uploaded);

  modal.appendChild(header);
  modal.appendChild(body);

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  // Animate in
  requestAnimationFrame(() => backdrop.classList.add('open'));

  // Close on backdrop click (outside modal)
  backdrop.addEventListener('click', function (e) {
    if (e.target === backdrop) closeModal();
  });

  // Close on Escape
  function onEsc(e) {
    if (e.key === 'Escape') closeModal();
  }
  document.addEventListener('keydown', onEsc);

  function closeModal() {
    backdrop.classList.remove('open');
    backdrop.classList.add('closing');
    document.removeEventListener('keydown', onEsc);
    setTimeout(() => {
      if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    }, 220);
  }
}

async function loadHistory(updateOverview = true) {
  try {
    const data = await callApi('/analysis/history');
    analysesCache = Array.isArray(data) ? data : [];
    safeSetHTML(selectors.historyList, analysesCache.length ? analysesCache.map(buildHistoryCard).join('') : '<p>No analysis history found</p>');

    // Compute overview statistics
    const total = analysesCache.length;
    const scores = analysesCache.map((a) => Number(a?.atsScore ?? 0)).filter((n) => !Number.isNaN(n));
    const highest = scores.length ? Math.max(...scores) : 0;
    const average = scores.length ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length) : 0;
    const latestResume = analysesCache[0]?.resume?.filename ? cleanFilename(analysesCache[0].resume.filename) : (analysesCache.length ? cleanFilename(analysesCache[0]?.resume?.filename || '') : '—');

    safeSetText(selectors.statTotalAnalyses, `${total}`);
    safeSetText(selectors.statHighestScore, `${highest}%`);
    safeSetText(selectors.statAverageScore, `${average}%`);
    safeSetText(selectors.statLatestResume, latestResume);

    // Also populate profile overview fields if present
    safeSetText(selectors.profileTotalAnalyses, `${total}`);
    safeSetText(selectors.profileHighestScore, `${highest}%`);

    if (updateOverview) {
      safeSetText(selectors.overviewCount, `${total}`);
      if (analysesCache[0]) {
        // Latest analysis (most recent first)
        const latest = analysesCache[0];
        const latestAts = Number(latest?.atsScore ?? 0);
        // If a separate strength metric exists use it, otherwise fall back to ATS score
        const latestStrength = Number(latest?.strength ?? latestAts);
        safeSetText(selectors.latestScore, `${latestAts}%`);
        safeSetText(selectors.overviewScore, `${latestAts}%`);
        safeSetText(selectors.overviewStrength, `${Math.min(100, Math.round(latestStrength))}%`);
      }
    }
    return analysesCache;
  } catch (error) {
    safeSetHTML(selectors.historyList, `<p>${error.message}</p>`);
    return [];
  }
}

function filterHistory(event) {
  const raw = event?.target?.value ?? '';
  const query = raw.toLowerCase().trim();

  // If query is empty, show full history
  if (!query) {
    safeSetHTML(selectors.historyList, analysesCache.length ? analysesCache.map(buildHistoryCard).join('') : '<p>No analysis history found</p>');
    return;
  }

  const filtered = analysesCache.filter((item) => {
    const filename = item?.resume?.filename?.toLowerCase?.() || '';
    const missing = Array.isArray(item?.missingSkills) ? item.missingSkills.join(' ').toLowerCase() : '';
    const scoreStr = `${item?.atsScore ?? ''}`;
    // Match by filename, ATS score (partial number), or missing skills
    return filename.includes(query) || missing.includes(query) || scoreStr.includes(query);
  });

  safeSetHTML(selectors.historyList, filtered.length ? filtered.map(buildHistoryCard).join('') : '<p>No matching results found</p>');
}

function activateUploadArea() {
  if (selectors.uploadArea) {
    selectors.uploadArea.addEventListener('click', () => selectors.resumeInput?.click?.());
    selectors.uploadArea.addEventListener('dragover', (event) => {
      event.preventDefault();
      safeAddClass(selectors.uploadArea, 'dragover');
    });
    selectors.uploadArea.addEventListener('dragleave', () => {
      safeRemoveClass(selectors.uploadArea, 'dragover');
    });
    selectors.uploadArea.addEventListener('drop', (event) => {
      event.preventDefault();
      safeRemoveClass(selectors.uploadArea, 'dragover');
      const file = event.dataTransfer?.files?.[0];
      if (file) handleSelectedFile(file);
    });
  }

  if (selectors.resumeInput) {
    selectors.resumeInput.addEventListener('change', (event) => {
      const file = event.target?.files?.[0];
      if (file) handleSelectedFile(file);
    });
  }
}

function applyTheme() {
  const current = localStorage.getItem('theme') || 'dark';
  document.documentElement.dataset.theme = current;
  safeSetText(selectors.themeToggle, current === 'dark' ? '🌙' : '☀️');
}

function initThemeToggle() {
  if (selectors.themeToggle) {
    selectors.themeToggle.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('theme', next);
      applyTheme();
    });
  }
  applyTheme();
}

function initialize() {
  initThemeToggle();
  activateUploadArea();

  if (selectors.loginForm) {
    selectors.loginForm.addEventListener('submit', handleLogin);
  }
  if (selectors.registerForm) {
    selectors.registerForm.addEventListener('submit', handleRegister);
  }
  if (selectors.runAnalysisBtn) {
    selectors.runAnalysisBtn.addEventListener('click', runAnalysis);
  }
  if (selectors.historySearch) {
    selectors.historySearch.addEventListener('input', filterHistory);
  }
  if (selectors.logoutBtn) {
    selectors.logoutBtn.addEventListener('click', () => {
      clearAuth();
      window.location.reload();
    });
  }

  if (selectors.tabLogin) {
    selectors.tabLogin.addEventListener('click', () => {
      safeAddClass(selectors.tabLogin, 'active');
      safeRemoveClass(selectors.tabRegister, 'active');
      safeAddClass(selectors.loginForm, 'active');
      safeRemoveClass(selectors.registerForm, 'active');
      safeSetText(selectors.authMessage, '');
    });
  }
  if (selectors.tabRegister) {
    selectors.tabRegister.addEventListener('click', () => {
      safeAddClass(selectors.tabRegister, 'active');
      safeRemoveClass(selectors.tabLogin, 'active');
      safeAddClass(selectors.registerForm, 'active');
      safeRemoveClass(selectors.loginForm, 'active');
      safeSetText(selectors.authMessage, '');
    });
  }

  selectors.navButtons.forEach((button) => {
    button.addEventListener('click', () => toggleView(`view-${button.dataset.view}`));
  });

  if (localStorage.getItem(tokenKey)) {
    showDashboard();
  }
}

initialize();
