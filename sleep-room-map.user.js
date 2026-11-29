// ==UserScript==
// @name         Sleep Room Map
// @namespace    https://github.com/
// @version      1.1.0
// @description  Map of open and taken CrewNav sleep rooms, tap-to-check-in, and a preference-list button.
// @match        https://pilot.fedex.com/crewnav/*
// @run-at       document-start
// @inject-into  page
// @grant        none
// ==/UserScript==

(function () {
  'use strict';
  if (window.__sleepRoomMap) return;
  window.__sleepRoomMap = true;

  // ---------------------------------------------------------------
  // Settings. The preference list can also be edited inside the app
  // (gear button); edits are saved on this phone.
  // ---------------------------------------------------------------
  const DEFAULT_PREFERENCES = ['C464', 'C463', 'C462', 'C434', 'C433', 'C412', 'C411', 'C410', '6122', '6121'];
  const AUTO_OPEN_ON_CHECKIN_PAGE = true;   // open the map automatically on the sleep room page
  const AUTO_REFRESH_SECONDS = 60;          // refresh room status while the map is open

  // Floor plans by CrewNav facility id. 1 = MEM (from sleeproommap.pptx).
  // Positions are approximate, in the drawing's own units.
  const LAYOUTS = { '1': {"name":"MEM","view":[85,15,1175,600],"cells":[["C476",101.0,29.5,35.2,35,"r"],["C475",136.2,29.5,35.2,35,"r"],["C474",171.4,29.5,35.2,35,"r"],["C473",206.6,29.5,35.2,35,"r"],["C472",241.8,29.5,35.2,35,"r"],["C449",277.0,29.5,35.2,35,"r"],["C448",312.2,29.5,35.2,35,"r"],["C447",347.4,29.5,35.2,35,"r"],["C424",382.6,29.5,35.2,35,"r"],["C423",417.8,29.5,35.2,35,"r"],["C422",453.0,29.5,35.2,35,"r"],["C422A Storage",489.7,29.5,33.8,57,"s"],["C421",489.7,87,33.8,36,"r"],["C495",101.8,105.0,35.2,35.2,"r"],["C494",101.8,140.7,35.2,35.2,"r"],["C493",101.8,176.4,35.2,35.2,"r"],["C492",101.8,212.1,35.2,35.2,"r"],["C491",101.8,247.8,35.2,35.2,"r"],["C490",101.8,283.5,35.2,35.2,"r"],["C489",101.8,319.2,35.2,35.2,"r"],["C488",101.8,354.9,35.2,35.2,"r"],["C487",101.8,390.6,35.2,35.2,"r"],["C486",101.8,426.3,35.2,35.2,"r"],["C485",101.8,462.0,35.2,35.2,"r"],["C484",101.8,497.7,35.2,35.2,"r"],["C484B Linen",101.8,533,35.2,34.5,"s"],["C484A Linen",101.8,568,35.2,34.5,"s"],["C400",489.7,189.0,33.8,35.2,"r"],["C401",489.7,224.7,33.8,35.2,"r"],["C402",489.7,260.4,33.8,35.2,"r"],["C403",489.7,296.1,33.8,35.2,"r"],["C404",489.7,331.8,33.8,35.2,"r"],["C405",489.7,367.5,33.8,35.2,"r"],["C406",489.7,403.2,33.8,35.2,"r"],["C407",489.7,438.9,33.8,35.2,"r"],["C408",489.7,474.6,33.8,35.2,"r"],["C409",489.7,510.3,33.8,35.2,"r"],["Storage",181,567,26,35,"s"],["C464",207.6,567,35.3,35,"r"],["C463",242.9,567,35.3,35,"r"],["C462",278.1,567,35.3,35,"r"],["C434",313.4,567,35.3,35,"r"],["C433",348.6,567,35.3,35,"r"],["C412A Standpipe",383.9,567,35.3,35,"s"],["C412",419.2,567,35.3,35,"r"],["C411",454.4,567,35.3,35,"r"],["C410",489.7,567,35.3,35,"r"],["C477C Toilet",172.7,91.6,35.4,35.5,"t"],["C477B Toilet",172.7,127.1,35.4,35.5,"t"],["C477A Toilet",172.7,162.6,35.4,35.5,"t"],["C477",172.7,198.1,35.4,35.5,"r"],["C478",172.7,233.6,35.4,35.5,"r"],["C479",172.7,269.1,35.4,35.5,"r"],["C471B Janitor",208.1,91.6,35.4,35.5,"s"],["C471A Toilet",208.1,127.1,35.4,35.5,"t"],["C471",208.1,162.6,35.4,35.5,"r"],["C470",208.1,198.1,35.4,35.5,"r"],["C469",208.1,233.6,35.4,35.5,"r"],["C468",208.1,269.1,35.4,35.5,"r"],["C480",172.7,331.3,35.4,35.5,"r"],["C481",172.7,366.8,35.4,35.5,"r"],["C482",172.7,402.3,35.4,35.5,"r"],["C483",172.7,437.8,35.4,35.5,"r"],["C483B Toilet",172.7,473.3,35.4,35.5,"t"],["C483A Toilet",172.7,508.8,35.4,35.5,"t"],["C467A Janitor",208.1,331.3,35.4,35.5,"s"],["C467",208.1,366.8,35.4,35.5,"r"],["C466",208.1,402.3,35.4,35.5,"r"],["C465",208.1,437.8,35.4,35.5,"r"],["C465B Toilet",208.1,473.3,35.4,35.5,"t"],["C465A Toilet",208.1,508.8,35.4,35.5,"t"],["C450",277.4,91.6,35.4,35.5,"r"],["C451",277.4,127.1,35.4,35.5,"r"],["C452",277.4,162.6,35.4,35.5,"r"],["C453",277.4,198.1,35.4,35.5,"r"],["C454",277.4,233.6,35.4,35.5,"r"],["C455",277.4,269.1,35.4,35.5,"r"],["C446",312.8,91.6,35.4,35.5,"r"],["C445",312.8,127.1,35.4,35.5,"r"],["C444",312.8,162.6,35.4,35.5,"r"],["C443",312.8,198.1,35.4,35.5,"r"],["C442",312.8,233.6,35.4,35.5,"r"],["C441",312.8,269.1,35.4,35.5,"r"],["C456",277.4,331.3,35.4,35.5,"r"],["C457",277.4,366.8,35.4,35.5,"r"],["C458",277.4,402.3,35.4,35.5,"r"],["C459",277.4,437.8,35.4,35.5,"r"],["C460",277.4,473.3,35.4,35.5,"r"],["C461",277.4,508.8,35.4,35.5,"r"],["C440",312.8,331.3,35.4,35.5,"r"],["C439",312.8,366.8,35.4,35.5,"r"],["C438",312.8,402.3,35.4,35.5,"r"],["C437",312.8,437.8,35.4,35.5,"r"],["C436",312.8,473.3,35.4,35.5,"r"],["C435",312.8,508.8,35.4,35.5,"r"],["C425B Toilet",378.4,91.6,35.4,35.5,"t"],["C425A Toilet",378.4,127.1,35.4,35.5,"t"],["C425",378.4,162.6,35.4,35.5,"r"],["C426",378.4,198.1,35.4,35.5,"r"],["C427",378.4,233.6,35.4,35.5,"r"],["C428",378.4,269.1,35.4,35.5,"r"],["C420B Toilet",413.8,91.6,35.4,35.5,"t"],["C420A Toilet",413.8,127.1,35.4,35.5,"t"],["C420",413.8,162.6,35.4,35.5,"r"],["C419",413.8,198.1,35.4,35.5,"r"],["C418",413.8,233.6,35.4,35.5,"r"],["C417",413.8,269.1,35.4,35.5,"r"],["C429",378.4,331.3,35.4,35.5,"r"],["C430",378.4,366.8,35.4,35.5,"r"],["C431",378.4,402.3,35.4,35.5,"r"],["C432",378.4,437.8,35.4,35.5,"r"],["C432B Toilet",378.4,473.3,35.4,35.5,"t"],["C432A Toilet",378.4,508.8,35.4,35.5,"t"],["C416",413.8,331.3,35.4,35.5,"r"],["C415",413.8,366.8,35.4,35.5,"r"],["C414",413.8,402.3,35.4,35.5,"r"],["C413",413.8,437.8,35.4,35.5,"r"],["C413B Toilet",413.8,473.3,35.4,35.5,"t"],["C413A Toilet",413.8,508.8,35.4,35.5,"t"],["6102",542.9,196.5,31,33.2,"r"],["6104",542.9,230.2,31,33.2,"r"],["6106",542.9,263.9,31,33.2,"r"],["6108",542.9,297.6,31,33.2,"r"],["6110",542.9,331.3,31,33.2,"r"],["6112",542.9,365.0,31,33.2,"r"],["6114",542.9,398.7,31,33.2,"r"],["6116",542.9,432.4,31,33.2,"r"],["6118",542.9,466.1,31,33.2,"r"],["6120",542.9,499.8,31,33.2,"r"],["6101",599,196.5,29.5,33.2,"r"],["6103",599,230.2,29.5,33.2,"r"],["6105",599,263.9,29.5,33.2,"r"],["6107",599,297.6,29.5,33.2,"r"],["6109 Storage",599,331.3,29.5,33.2,"s"],["6111",599,365.0,29.5,33.2,"r"],["6113",599,398.7,29.5,33.2,"r"],["6115",599,432.4,29.5,33.2,"r"],["6117",599,466.1,29.5,33.2,"r"],["6119",599,499.8,29.5,33.2,"r"],["6202",628.5,196.5,28.5,33.2,"r"],["6204",628.5,230.2,28.5,33.2,"r"],["6206",628.5,263.9,28.5,33.2,"r"],["6208",628.5,297.6,28.5,33.2,"r"],["6210",628.5,331.3,28.5,33.2,"r"],["6212",628.5,365.0,28.5,33.2,"r"],["6214",628.5,398.7,28.5,33.2,"r"],["6216",628.5,432.4,28.5,33.2,"r"],["6218",628.5,466.1,28.5,33.2,"r"],["6220",628.5,499.8,28.5,33.2,"r"],["6122",541,571,27.6,37,"r"],["6121",569.7,571,28.3,37,"r"],["Front desk",680.6,200,29,20.5,"s"],["Storage",710,200,29.4,20.5,"s"],["6201",680.6,221.0,29,33,"r"],["6203",680.6,255.8,29,33,"r"],["6205",680.6,290.6,29,33,"r"],["6207",680.6,325.4,29,33,"r"],["6209",680.6,360.2,29,33,"r"],["6211",680.6,395.0,29,33,"r"],["6213",680.6,429.8,29,33,"r"],["6302",710,221.0,29.4,33,"r"],["6304",710,255.8,29.4,33,"r"],["6306",710,290.6,29.4,33,"r"],["6308 Storage",710,325.4,29.4,33,"s"],["6310",710,360.2,29.4,33,"r"],["6312",710,395.0,29.4,33,"r"],["6314",710,429.8,29.4,33,"r"],["6301",765,221.2,26.4,33,"r"],["6303",765,255.5,26.4,33,"r"],["6305",765,289.8,26.4,33,"r"],["6307",765,324.1,26.4,33,"r"],["6309",765,358.4,26.4,33,"r"],["6311",765,392.7,26.4,33,"r"],["6313",765,427.0,26.4,33,"r"],["6402",791.4,221.2,26.4,33,"r"],["6404",791.4,255.5,26.4,33,"r"],["6406",791.4,289.8,26.4,33,"r"],["6408",791.4,324.1,26.4,33,"r"],["6410",791.4,358.4,26.4,33,"r"],["6412",791.4,392.7,26.4,33,"r"],["6414",791.4,427.0,26.4,33,"r"],["6401",839,221.2,26.4,33,"r"],["6403",839,255.5,26.4,33,"r"],["6405",839,289.8,26.4,33,"r"],["6407",839,324.1,26.4,33,"r"],["6409",839,358.4,26.4,33,"r"],["6411",839,392.7,26.4,33,"r"],["6413",839,427.0,26.4,33,"r"],["6502",866,221.2,27.6,33,"r"],["6504",866,255.5,27.6,33,"r"],["6506",866,289.8,27.6,33,"r"],["6508",866,324.1,27.6,33,"r"],["6510",866,358.4,27.6,33,"r"],["6512",866,392.7,27.6,33,"r"],["6514",866,427.0,27.6,33,"r"],["6501",913.8,221.2,26.4,33,"r"],["6503",913.8,255.5,26.4,33,"r"],["6505",913.8,289.8,26.4,33,"r"],["6507",913.8,324.1,26.4,33,"r"],["6509 Storage",913.8,358.4,26.4,33,"s"],["6511",913.8,392.7,26.4,33,"r"],["6513",913.8,427.0,26.4,33,"r"],["6602",940.2,221.2,26.4,33,"r"],["6604",940.2,255.5,26.4,33,"r"],["6606",940.2,289.8,26.4,33,"r"],["6608",940.2,324.1,26.4,33,"r"],["6610",940.2,358.4,26.4,33,"r"],["6612",940.2,392.7,26.4,33,"r"],["6614",940.2,427.0,26.4,33,"r"],["6601",988,221.2,26.4,33,"r"],["6603",988,255.5,26.4,33,"r"],["6605",988,289.8,26.4,33,"r"],["6607",988,324.1,26.4,33,"r"],["6609 Storage",988,358.4,26.4,33,"s"],["6611",988,392.7,26.4,33,"r"],["6613",988,427.0,26.4,33,"r"],["6702",1016.7,221.2,27.6,33,"r"],["6704",1016.7,255.5,27.6,33,"r"],["6706",1016.7,289.8,27.6,33,"r"],["6708",1016.7,324.1,27.6,33,"r"],["6710",1016.7,358.4,27.6,33,"r"],["6712",1016.7,392.7,27.6,33,"r"],["6714",1016.7,427.0,27.6,33,"r"],["6701",1071,221.2,27.7,33,"r"],["6703",1071,255.5,27.7,33,"r"],["6705",1071,289.8,27.7,33,"r"],["6707",1071,324.1,27.7,33,"r"],["6709",1071,358.4,27.7,33,"r"],["6711",1071,392.7,27.7,33,"r"],["6713",1071,427.0,27.7,33,"r"],["6715",1071,461.3,27.7,33,"r"],["6717",1071,495.6,27.7,33,"r"],["6802",1098.7,221.2,27.5,33,"r"],["6804",1098.7,255.5,27.5,33,"r"],["6806",1098.7,289.8,27.5,33,"r"],["6808",1098.7,324.1,27.5,33,"r"],["6810 Storage",1098.7,358.4,27.5,33,"s"],["6812",1098.7,392.7,27.5,33,"r"],["6814",1098.7,427.0,27.5,33,"r"],["6816",1098.7,461.3,27.5,33,"r"],["6818",1098.7,495.6,27.5,33,"r"],["6719 Storage",1071,529,27.7,16,"s"],["6820 Storage",1098.7,529,27.5,16,"s"],["6801",1152.7,221.2,27.5,33,"r"],["6803",1152.7,255.5,27.5,33,"r"],["6805",1152.7,289.8,27.5,33,"r"],["6807",1152.7,324.1,27.5,33,"r"],["6809",1152.7,358.4,27.5,33,"r"],["6811",1152.7,392.7,27.5,33,"r"],["6813",1152.7,427.0,27.5,33,"r"],["6815",1152.7,461.3,27.5,33,"r"],["6817",1152.7,495.6,27.5,33,"r"],["6721",1070,566.6,26.8,33,"r"],["6822",1097.6,566.6,27.4,33,"r"],["6821",1125.8,566.6,26.9,33,"r"],["Women's Toilet/Shower",678.8,481,72,127,"b"],["Janitor",656.7,565.7,22,42.3,"s"],["Men's Toilet/Shower",861,484,150,119,"b"],["C315 Mechanical",762,515,99,87,"m"],["",751,484,44,31,"b"],["",830,484,31,31,"b"],["Janitor",1015,485.7,25.6,31.3,"s"],["Linens",1015,517,25.6,81,"s"],["Women's Toilet/Shower",1180,223,53.5,184,"b"],["Men's Toilet/Shower",1180,407,73.7,191,"b"],["",1149,524,31,42.6,"b"]],"walls":[[[92,23],[527,23],[527,137]],[[527,185],[527,605],[181,605]],[[137,605],[92,605],[92,23]],[[535,197],[1253,197]],[[535,197],[535,608],[614,608]],[[640,608],[1044,608]],[[1068,608],[1253,608],[1253,197]]]} };

  const API = '/cis/sleeproom';
  const S = {
    auth: null,          // "Bearer ..." captured from CrewNav's own requests
    extra: {},           // other headers CrewNav sends to the API
    facilityId: null,
    vacant: [],
    all: null,           // full room list, if the site allows it
    loadedAt: null,
    busy: false,
    zoom: null,          // floor-plan zoom (null = default)
    view: null,          // 'plan' or 'list'
    centered: false,
  };

  // ---------------------------------------------------------------
  // 1. Watch CrewNav's own API calls to pick up the login token and
  //    the station (facility) it is showing. Nothing is sent anywhere
  //    except back to pilot.fedex.com.
  // ---------------------------------------------------------------
  const XO = XMLHttpRequest.prototype.open;
  const XH = XMLHttpRequest.prototype.setRequestHeader;
  const XS = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__srm = { url: String(url) };
    return XO.apply(this, arguments);
  };
  XMLHttpRequest.prototype.setRequestHeader = function (k, v) {
    if (this.__srm && this.__srm.url.indexOf(API + '/') !== -1) {
      if (/^authorization$/i.test(k)) S.auth = v;
      else if (!/^(content-type|accept)$/i.test(k)) S.extra[k] = v;
    }
    return XH.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    const meta = this.__srm;
    if (meta && /\/crewRest\/(\d+)\/crewRests\/vacant/.test(meta.url)) {
      this.addEventListener('load', () => {
        try {
          S.facilityId = meta.url.match(/\/crewRest\/(\d+)\//)[1];
          const j = JSON.parse(this.responseText);
          if (j && Array.isArray(j.data)) { S.vacant = j.data; S.loadedAt = new Date(); render(); }
        } catch (e) { /* ignore */ }
      });
    }
    return XS.apply(this, arguments);
  };

  // ---------------------------------------------------------------
  // 2. Data
  // ---------------------------------------------------------------
  function headers() {
    const h = Object.assign({ Accept: 'application/json', 'Content-Type': 'application/json' }, S.extra);
    if (S.auth) h.Authorization = S.auth;
    return h;
  }
  async function api(path) {
    const r = await fetch(API + path, { headers: headers(), credentials: 'include' });
    if (r.status === 401 || r.status === 403) throw new Error('auth');
    const txt = await r.text();
    if (!txt) throw new Error('empty');
    const j = JSON.parse(txt);
    if (Array.isArray(j)) return j;
    if (j && j.responseType && j.responseType !== 'SUCCESS') throw new Error(j.msg || 'error');
    return j && 'data' in j ? j.data : j;
  }
  function nativeRefreshButton() {
    return [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'refresh');
  }
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

  async function ensureAuth() {
    if (S.auth && S.facilityId) return true;
    const b = nativeRefreshButton();       // make CrewNav call its API so we can see the token
    if (b) b.click();
    for (let i = 0; i < 20 && !(S.auth && S.facilityId); i++) await sleep(250);
    return !!(S.auth && S.facilityId);
  }

  async function loadRooms() {
    if (S.busy) return;
    S.busy = true; setStatus('Loading rooms…');
    try {
      if (!(await ensureAuth())) { setStatus('Waiting for CrewNav to finish loading. Tap refresh in a moment.'); return; }
      const now = Date.now();
      try {
        S.vacant = await api(`/crewRest/${S.facilityId}/crewRests/vacant?start=${now}&end=${now + 12 * 3600e3}`);
      } catch (e) {
        if (e.message === 'auth') { S.auth = null; await ensureAuth(); S.vacant = await api(`/crewRest/${S.facilityId}/crewRests/vacant?start=${now}&end=${now + 12 * 3600e3}`); }
        else throw e;
      }
      if (S.all !== false) {           // full list is usually staff-only; try once
        try { S.all = await api(`/crewRest/${S.facilityId}/crewRests/all`); }
        catch (e) { S.all = false; }
      }
      S.loadedAt = new Date();
      setStatus('');
    } catch (e) {
      setStatus('Could not load rooms (' + e.message + '). Tap refresh.');
    } finally {
      S.busy = false; render();
    }
  }

  // ---------------------------------------------------------------
  // 3. Preferences (saved on this phone)
  // ---------------------------------------------------------------
  function getPrefs() {
    try { const v = localStorage.getItem('srm-prefs'); if (v) return JSON.parse(v); } catch (e) { }
    return DEFAULT_PREFERENCES.slice();
  }
  function setPrefs(list) {
    try { localStorage.setItem('srm-prefs', JSON.stringify(list)); } catch (e) { }
  }
  const norm = s => String(s || '').trim().toUpperCase();

  // ---------------------------------------------------------------
  // 4. Room model: open (vacant), taken, or out of service.
  //    Other pilots' names in the data are never shown.
  // ---------------------------------------------------------------
  // The site only tells pilots which rooms are open. To show taken rooms
  // too, every room ever seen open at a station is remembered on this
  // phone; a remembered room that is not open now is shown as taken.
  function knownKey() { return 'srm-known-' + S.facilityId; }
  function getKnown() {
    try { return JSON.parse(localStorage.getItem(knownKey()) || '{}'); } catch (e) { return {}; }
  }
  function rememberRooms(list) {
    if (!S.facilityId || !list.length) return;
    const k = getKnown();
    list.forEach(r => { k[r.crewRestId] = { crewRestId: r.crewRestId, crewRestNumber: r.crewRestNumber, crewRestSubTypeName: r.crewRestSubTypeName }; });
    try { localStorage.setItem(knownKey(), JSON.stringify(k)); } catch (e) { }
  }

  function rooms() {
    const vacantIds = new Set(S.vacant.map(r => r.crewRestId));
    rememberRooms(S.vacant);
    let base;
    if (Array.isArray(S.all) && S.all.length) base = S.all;
    else {
      const m = new Map();
      Object.values(getKnown()).forEach(r => m.set(r.crewRestId, r));
      S.vacant.forEach(r => m.set(r.crewRestId, r));
      base = [...m.values()];
    }
    const list = base.map(r => {
      const st = norm(r.crewRestStatus);
      let state = 'taken';
      if (vacantIds.has(r.crewRestId)) state = 'open';
      else if (/SERVICE|MAINT|REPAIR|CLEAN|BLOCK|INACTIVE|DISABLED/.test(st)) state = 'out';
      return { id: r.crewRestId, num: String(r.crewRestNumber), type: r.crewRestSubTypeName || '', status: st, state };
    });
    const known = new Set(list.map(r => norm(r.num)));
    // rooms on this station's floor plan that are not open are taken
    const lay = LAYOUTS[S.facilityId];
    if (lay) lay.cells.forEach(c => {
      const key = norm(c[0].split(' ')[0]);
      if (c[5] === 'r' && !known.has(key)) { known.add(key); list.push({ id: null, num: key, type: '', status: '', state: 'taken' }); }
    });
    // preference rooms never seen open at this station yet
    getPrefs().forEach(p => { if (!known.has(norm(p))) list.push({ id: null, num: norm(p), type: '', status: '', state: 'unknown' }); });
    return list;
  }
  function hallOf(num) { return num.length > 2 ? num.slice(0, num.length - 2) : num; }
  function sortKey(num) { const m = num.match(/^(\D*)(\d+)/); return m ? [m[1], +m[2]] : [num, 0]; }
  function cmp(a, b) { const x = sortKey(a.num), y = sortKey(b.num); return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1]; }

  // ---------------------------------------------------------------
  // 5. Check in by driving CrewNav's own controls, so the site's
  //    normal rules and messages still apply.
  // ---------------------------------------------------------------
  async function checkIn(room) {
    hideSheet(); setStatus('Selecting room ' + room.num + '…');
    let input = null;
    for (let i = 0; i < 20 && !input; i++) {
      input = document.querySelector(`input[type=radio][value="${room.id}"]`);
      if (!input) await sleep(250);
    }
    if (!input) { setStatus('Room ' + room.num + ' is no longer in the open list. Refreshing…'); loadRooms(); return; }
    const label = input.closest('label') || input;
    label.click();
    let btn = null;
    for (let i = 0; i < 20; i++) {
      btn = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Check In');
      if (btn && !btn.disabled) break;
      await sleep(150);
    }
    if (!btn || btn.disabled) { closeMap(); setStatus(''); alertBar('Room ' + room.num + ' is selected. Tap Check In to finish.'); return; }
    btn.click();
    closeMap();
    alertBar('Check-in sent for room ' + room.num + '. Watch for CrewNav\'s confirmation.');
  }

  function bestPreferred() {
    const open = rooms().filter(r => r.state === 'open');
    const byNum = new Map(open.map(r => [norm(r.num), r]));
    for (const p of getPrefs()) { const r = byNum.get(norm(p)); if (r) return r; }
    return null;
  }

  // ---------------------------------------------------------------
  // 6. UI (inside a shadow root so CrewNav's styles don't interfere)
  // ---------------------------------------------------------------
  let host, root, refreshTimer = null;
  const CSS = `
  :host{all:initial}
  *{box-sizing:border-box;font-family:-apple-system,system-ui,Segoe UI,Roboto,sans-serif}
  .fab{position:fixed;right:16px;bottom:16px;z-index:2147483646;background:#4d148c;color:#fff;border:0;border-radius:28px;padding:14px 18px;font-size:16px;font-weight:600;box-shadow:0 4px 14px rgba(0,0,0,.3)}
  .wrap{position:fixed;inset:0;z-index:2147483647;background:#f4f2f8;display:none;flex-direction:column}
  .wrap.on{display:flex}
  header{background:#4d148c;color:#fff;padding:calc(env(safe-area-inset-top) + 10px) 12px 10px;display:flex;align-items:center;gap:8px}
  header h1{font-size:18px;margin:0;flex:1}
  header button{background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:8px;font-size:18px;width:40px;height:40px}
  .bar{padding:8px 12px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;background:#fff;border-bottom:1px solid #ddd}
  .pref{flex:1 1 100%;background:#ff6200;color:#fff;border:0;border-radius:10px;padding:14px;font-size:17px;font-weight:700}
  .pref:disabled{background:#bbb}
  .legend{display:flex;gap:4px 10px;font-size:12px;color:#444;flex-wrap:wrap}
  .legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px}
  .status{font-size:13px;color:#555;flex:1 1 100%}
  .body{flex:1;overflow:auto;padding:10px 12px calc(env(safe-area-inset-bottom) + 80px)}
  .hall{margin-bottom:16px}
  .hall h2{font-size:14px;color:#4d148c;margin:0 0 6px;text-transform:uppercase;letter-spacing:.04em}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}
  .room{border:0;border-radius:8px;padding:10px 2px 8px;font-size:15px;font-weight:700;position:relative;min-height:54px}
  .room small{display:block;font-size:10px;font-weight:500;margin-top:2px;opacity:.85}
  .open{background:#1f9d55;color:#fff}
  .taken{background:#c9c6cf;color:#555}
  .out{background:#e8b04a;color:#4a3300}
  .unknown{background:#fff;color:#777;border:1px dashed #aaa}
  .star{position:absolute;top:2px;right:4px;font-size:11px;color:#ffd84d}
  .taken .star,.unknown .star,.out .star{color:#7a5cff}
  .sheet{position:fixed;left:0;right:0;bottom:0;background:#fff;border-radius:16px 16px 0 0;box-shadow:0 -6px 20px rgba(0,0,0,.25);padding:18px 16px calc(env(safe-area-inset-bottom) + 18px);transform:translateY(110%);transition:transform .2s,visibility .2s;visibility:hidden;z-index:3}
  .sheet.on{transform:none;visibility:visible}
  .sheet h3{margin:0 0 6px;font-size:20px}
  .sheet p{margin:0 0 14px;color:#444;font-size:15px}
  .row{display:flex;gap:10px}
  .row button{flex:1;padding:14px;border-radius:10px;border:0;font-size:16px;font-weight:700}
  .go{background:#4d148c;color:#fff}.no{background:#eee;color:#333}
  textarea{width:100%;min-height:120px;font-size:16px;padding:8px;border-radius:8px;border:1px solid #bbb}
  .tabs{display:flex;gap:6px;align-items:center;flex:1 1 100%}
  .tabs button{border:1px solid #4d148c;background:#fff;color:#4d148c;border-radius:8px;padding:7px 12px;font-size:14px;font-weight:600}
  .tabs button.sel{background:#4d148c;color:#fff}
  .tabs .sp{flex:1}
  .tabs .z{width:40px;padding:7px 0;font-size:18px}
  .body.plan{padding:8px;background:#fafafa}
  .body.plan svg{display:block;touch-action:manipulation}
  .body.plan g.room{cursor:pointer}
  .toast{position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 80px);background:#222;color:#fff;padding:12px 14px;border-radius:10px;font-size:15px;z-index:2147483647;display:none}
  .toast.on{display:block}
  `;

  function build() {
    if (host) return;
    host = document.createElement('div');
    host.id = 'sleep-room-map';
    document.documentElement.appendChild(host);
    root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style>
      <button class="fab" id="fab">Room Map</button>
      <div class="toast" id="toast"></div>
      <div class="wrap" id="wrap">
        <header><h1 id="title">Sleep Rooms</h1>
          <button id="refresh" title="Refresh">&#8635;</button>
          <button id="gear" title="Preferences">&#9881;</button>
          <button id="close" title="Close">&#10005;</button></header>
        <div class="bar">
          <button class="pref" id="pref">Get my preferred room</button>
          <div class="tabs"><button id="vplan">Floor plan</button><button id="vlist">List</button><span class="sp"></span><button class="z" id="zout">&minus;</button><button class="z" id="zin">+</button></div>
          <div class="legend" id="legend"></div>
          <div class="status" id="status"></div>
        </div>
        <div class="body" id="body"></div>
        <div class="sheet" id="sheet"></div>
      </div>`;
    const $ = id => root.getElementById(id);
    $('fab').onclick = openMap;
    $('close').onclick = closeMap;
    $('refresh').onclick = loadRooms;
    $('gear').onclick = showPrefsEditor;
    $('vplan').onclick = () => setView('plan');
    $('vlist').onclick = () => setView('list');
    $('zin').onclick = () => zoomBy(1.25);
    $('zout').onclick = () => zoomBy(0.8);
    $('pref').onclick = () => {
      const r = bestPreferred();
      if (!r) { showSheet('No preferred room open', 'None of the rooms on your list are open right now. Pick any green room on the map.', null); return; }
      showSheet('Check in to ' + r.num + '?', 'Best open room on your list' + (r.type ? ' (' + r.type + ')' : '') + '.', () => checkIn(r));
    };
  }

  function openMap() {
    build();
    root.getElementById('wrap').classList.add('on');
    S.centered = false;
    root.getElementById('fab').style.display = 'none';
    loadRooms();
    clearInterval(refreshTimer);
    refreshTimer = setInterval(() => { if (!S.busy) loadRooms(); }, AUTO_REFRESH_SECONDS * 1000);
  }
  function closeMap() {
    if (!root) return;
    root.getElementById('wrap').classList.remove('on');
    root.getElementById('fab').style.display = '';
    clearInterval(refreshTimer);
  }
  function setStatus(t) { if (root) root.getElementById('status').textContent = t || (S.loadedAt ? 'Updated ' + S.loadedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''); }
  function alertBar(t) {
    build();
    const el = root.getElementById('toast');
    el.textContent = t; el.classList.add('on');
    setTimeout(() => el.classList.remove('on'), 6000);
  }

  function showSheet(title, text, onGo) {
    const sh = root.getElementById('sheet');
    sh.innerHTML = '';
    const h = document.createElement('h3'); h.textContent = title;
    const p = document.createElement('p'); p.textContent = text;
    const row = document.createElement('div'); row.className = 'row';
    const no = document.createElement('button'); no.className = 'no'; no.textContent = onGo ? 'Cancel' : 'OK'; no.onclick = hideSheet;
    row.appendChild(no);
    if (onGo) { const go = document.createElement('button'); go.className = 'go'; go.textContent = 'Check In'; go.onclick = onGo; row.appendChild(go); }
    sh.append(h, p, row);
    sh.classList.add('on');
  }
  function hideSheet() { if (root) root.getElementById('sheet').classList.remove('on'); }

  function showPrefsEditor() {
    const sh = root.getElementById('sheet');
    sh.innerHTML = '';
    const h = document.createElement('h3'); h.textContent = 'My preferred rooms';
    const p = document.createElement('p'); p.textContent = 'One room per line or comma-separated, best first.';
    const ta = document.createElement('textarea'); ta.value = getPrefs().join('\n');
    const row = document.createElement('div'); row.className = 'row'; row.style.marginTop = '10px';
    const no = document.createElement('button'); no.className = 'no'; no.textContent = 'Cancel'; no.onclick = hideSheet;
    const go = document.createElement('button'); go.className = 'go'; go.textContent = 'Save';
    go.onclick = () => { setPrefs(ta.value.split(/[\s,]+/).map(norm).filter(Boolean)); hideSheet(); render(); };
    row.append(no, go);
    sh.append(h, p, ta, row);
    sh.classList.add('on');
  }

  function currentView() {
    if (!LAYOUTS[S.facilityId]) return 'list';
    if (!S.view) { try { S.view = localStorage.getItem('srm-view') || 'plan'; } catch (e) { S.view = 'plan'; } }
    return S.view;
  }
  function setView(v) { S.view = v; S.centered = false; try { localStorage.setItem('srm-view', v); } catch (e) { } render(); }
  function defaultZoom(lay) { return Math.max(1, (window.innerWidth - 24) / lay.view[2]); }
  function zoomBy(f) {
    const lay = LAYOUTS[S.facilityId]; if (!lay || currentView() !== 'plan') return;
    const body = root.getElementById('body');
    const cx = (body.scrollLeft + body.clientWidth / 2) / body.scrollWidth, cy = (body.scrollTop + body.clientHeight / 2) / body.scrollHeight;
    S.zoom = Math.min(4, Math.max(0.3, (S.zoom || defaultZoom(lay)) * f));
    render();
    body.scrollLeft = cx * body.scrollWidth - body.clientWidth / 2;
    body.scrollTop = cy * body.scrollHeight - body.clientHeight / 2;
  }

  const LEGEND_LIST = '<span><i style="background:#1f9d55"></i>Open</span><span><i style="background:#c9c6cf"></i>Not open</span><span><i style="background:#e8b04a"></i>Out of service</span><span><i style="background:#fff;border:1px dashed #aaa"></i>Not seen yet</span><span>&#9733; On my list</span>';
  const LEGEND_PLAN = '<span><i style="background:#1f9d55"></i>Open</span><span><i style="background:#d5d2db"></i>Not open</span><span><i style="background:#2f6fd6"></i>Restroom</span><span><i style="background:#e3e7f0;border:1px solid #aab"></i>Storage / other</span><span><i style="background:#fff;border:2px solid #f5b800"></i>On my list</span>';

  function roomTap(r) {
    if (r.state === 'open') showSheet('Check in to ' + r.num + '?', (r.type ? r.type + ' room. ' : '') + 'CrewNav will confirm after you check in.', () => checkIn(r));
    else showSheet('Room ' + r.num, r.state === 'out' ? 'This room is out of service.' : r.state === 'unknown' ? 'This room has not shown up as open at this station yet. It may be at another station.' : 'This room is not open right now (taken or closed).', null);
  }

  function renderPlan(body, lay) {
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
    const byNum = new Map(rooms().map(r => [norm(r.num), r]));
    const prefs = new Set(getPrefs().map(norm));
    const z = S.zoom || defaultZoom(lay);
    const [vx, vy, vw, vh] = lay.view;
    const svg = el('svg', { viewBox: lay.view.join(' '), width: Math.round(vw * z), height: Math.round(vh * z) });
    el('rect', { x: vx, y: vy, width: vw, height: vh, fill: '#fafafa' }, svg);
    let target = null;
    const best = bestPreferred();
    lay.cells.forEach(([label, x, y, w, h, kind]) => {
      const key = norm(label.split(' ')[0]);
      const r = byNum.get(key);
      const bookable = kind === 'r' || (r && r.state === 'open');   // live data wins over the drawing
      const g = el('g', {}, svg);
      let fill, txt = '', tcol = '#333', fs = Math.min(w, h) * 0.3, rot = false, stroke = '#666', sw = 0.8;
      if (bookable) {
        const st = r ? r.state : 'taken';
        fill = st === 'open' ? '#1f9d55' : st === 'out' ? '#e8b04a' : '#d5d2db';
        tcol = st === 'open' ? '#fff' : '#555';
        txt = key;
        if (prefs.has(key)) { stroke = '#f5b800'; sw = 2.6; }
        g.setAttribute('class', 'room');
        g.addEventListener('click', () => roomTap(r || { num: key, state: 'taken' }));
        if (best && norm(best.num) === key) target = [x + w / 2, y + h / 2];
      } else if (kind === 't') { fill = '#2f6fd6'; txt = 'WC'; tcol = '#fff'; }
      else if (kind === 'b') { fill = '#2f6fd6'; txt = label; tcol = '#fff'; fs = 9; rot = h > w * 1.3; }
      else if (kind === 'm') { fill = '#c8c8c8'; txt = label; fs = 7; }
      else { fill = '#e3e7f0'; txt = label.replace(/^\S*\d\S*\s*/, '') || label; fs = Math.min(6, w * 0.22); rot = h > w * 1.6; }
      el('rect', { x, y, width: w, height: h, fill, stroke, 'stroke-width': sw }, g);
      if (txt) {
        const t = el('text', { x: x + w / 2, y: y + h / 2, fill: tcol, 'font-size': fs.toFixed(1), 'font-weight': bookable ? 700 : 500, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': '-apple-system,system-ui,sans-serif', 'pointer-events': 'none' }, g);
        if (rot) t.setAttribute('transform', `rotate(-90 ${x + w / 2} ${y + h / 2})`);
        t.textContent = txt;
      }
    });
    lay.walls.forEach(pl => el('polyline', { points: pl.map(a => a.join(',')).join(' '), fill: 'none', stroke: '#222', 'stroke-width': 3, 'stroke-linejoin': 'miter' }, svg));
    body.innerHTML = '';
    body.appendChild(svg);
    if (!S.centered && target && S.vacant.length) {    // scroll so the best preferred room is in view
      S.centered = true;
      requestAnimationFrame(() => {
        body.scrollLeft = (target[0] - vx) * z - body.clientWidth / 2;
        body.scrollTop = (target[1] - vy) * z - body.clientHeight / 2;
      });
    }
  }

  function render() {
    if (!root) return;
    const body = root.getElementById('body');
    const view = currentView(), lay = LAYOUTS[S.facilityId];
    root.getElementById('vplan').className = view === 'plan' ? 'sel' : '';
    root.getElementById('vlist').className = view === 'list' ? 'sel' : '';
    root.getElementById('vplan').style.display = lay ? '' : 'none';
    root.getElementById('zin').style.display = root.getElementById('zout').style.display = view === 'plan' ? '' : 'none';
    root.getElementById('legend').innerHTML = view === 'plan' ? LEGEND_PLAN : LEGEND_LIST;
    body.className = 'body' + (view === 'plan' ? ' plan' : '');
    if (view === 'plan') {
      renderPlan(body, lay);
      const bp = bestPreferred();
      root.getElementById('pref').textContent = bp ? 'Get my preferred room (' + bp.num + ')' : 'Get my preferred room';
      if (!S.busy) setStatus('');
      return;
    }
    const prefs = new Set(getPrefs().map(norm));
    const list = rooms().sort(cmp);
    const halls = new Map();
    list.forEach(r => { const k = hallOf(r.num); if (!halls.has(k)) halls.set(k, []); halls.get(k).push(r); });
    body.innerHTML = '';
    if (!list.length) { body.textContent = S.busy ? '' : 'No rooms loaded yet.'; }
    halls.forEach((rs, k) => {
      const sec = document.createElement('div'); sec.className = 'hall';
      const h = document.createElement('h2'); h.textContent = 'Hall ' + k + 'xx  ·  ' + rs.filter(r => r.state === 'open').length + ' open';
      const g = document.createElement('div'); g.className = 'grid';
      rs.forEach(r => {
        const b = document.createElement('button'); b.className = 'room ' + r.state;
        b.textContent = r.num;
        const sm = document.createElement('small');
        sm.textContent = r.state === 'open' ? (r.type || 'Open') : r.state === 'out' ? 'Out' : r.state === 'unknown' ? 'Not seen' : 'Not open';
        b.appendChild(sm);
        if (prefs.has(norm(r.num))) { const s = document.createElement('span'); s.className = 'star'; s.textContent = '★'; b.appendChild(s); }
        b.onclick = () => roomTap(r);
        g.appendChild(b);
      });
      sec.append(h, g); body.appendChild(sec);
    });
    const best = bestPreferred();
    const pb = root.getElementById('pref');
    pb.textContent = best ? 'Get my preferred room (' + best.num + ')' : 'Get my preferred room';
    if (!S.busy) setStatus('');
  }

  // ---------------------------------------------------------------
  // 7. Start once the page exists; open automatically on check-in page.
  // ---------------------------------------------------------------
  function start() {
    build();
    if (AUTO_OPEN_ON_CHECKIN_PAGE && /\/sleep-room\/home\/checkin/.test(location.pathname)) {
      setTimeout(openMap, 1500);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
