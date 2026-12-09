export const RULESET = '2026-12-08';
export const LIMIT = 10000;
export const sources = {
  names: 'https://support.microsoft.com/en-us/onedrive/restrictions-and-limitations-in-onedrive-and-sharepoint',
  cloud: 'https://learn.microsoft.com/en-us/office365/servicedescriptions/sharepoint-online-service-description/sharepoint-online-limits',
  desktop: 'https://support.microsoft.com/en-au/onedrive/what-are-file-path-length-limits'
};
export function destinationPath(value) {
  let path = String(value);
  if (/^https?:\/\//i.test(path)) {
    const url = new URL(path);
    if (url.search || url.hash || /\/_layouts\/|\/:\w:\//.test(url.pathname)) throw new Error('Use a library or folder URL, not a sharing link or a URL with a query.');
    try { path = decodeURIComponent(url.pathname); } catch { throw new Error('The destination URL has invalid percent encoding.'); }
  }
  path = path.replace(/^\/+|\/+$/g, '');
  if (!path || /[\\\r\n?#]/.test(path) || /(^|\/)\.\.?($|\/)/.test(path) || path.includes('//')) throw new Error('Enter the decoded destination path, for example sites/Operations/Shared Documents.');
  return path;
}
export function analyze(paths, destination, localRoot = '') {
  if (!Array.isArray(paths) || paths.length > LIMIT) throw new Error(`Use at most ${LIMIT.toLocaleString('en-US')} paths per run.`);
  const target = destinationPath(destination);
  const root = String(localRoot).replace(/[\\/]+$/g, '');
  const seen = new Map(), normalized = new Map(), folders = new Map();
  const rows = [];
  for (let n = 0; n < paths.length; n++) {
    const original = String(paths[n]);
    if (!original.trim()) continue;
    const path = original.replace(/\\/g, '/');
    const isFolder = path.endsWith('/');
    const relative = isFolder ? path.slice(0, -1) : path;
    const parts = relative.split('/');
    const findings = [];
    const add = (level, code, message) => findings.push({level, code, message});
    if (/^[a-z]:/i.test(path) || path.startsWith('/') || /^https?:/i.test(path)) add('block', 'RELATIVE_PATH', 'Supply paths relative to the source folder. Absolute paths and URLs are not accepted.');
    if (parts.some(p => !p || p === '.' || p === '..')) add('block','PATH_STRUCTURE','A path contains an empty, dot or parent segment. Review it manually.');
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (/["*:<>?\u0000-\u001f|]/.test(part)) add('block','INVALID_CHARACTER',`A segment contains a restricted character: ${part}`);
      if (/^\s|\s$/.test(part)) add('block','EDGE_SPACE',`Remove leading or trailing whitespace from: ${part}`);
      if (/\.$/.test(part)) add('review','TRAILING_DOT',`Windows may strip a trailing dot: ${part}`);
      if (/^(con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/i.test(part) || /^(\.lock|desktop\.ini)$/i.test(part) || /^~\$/.test(part) || /_vti_/i.test(part)) add('block','RESERVED_NAME',`A segment uses a restricted name: ${part}`);
      if (i === 0 && /^forms$/i.test(part)) add('review','FORMS_ROOT','Forms is reserved at the library root. Check whether the destination is the root or a subfolder.');
      if ((i < parts.length - 1 || isFolder) && /^[\u309b\u1027]/.test(part)) add('block','FOLDER_PREFIX',`A folder starts with a restricted character: ${part}`);
      if (part.length > 255) add('review','SEGMENT_LENGTH',`A segment exceeds 255 UTF-16 units; check Windows sync compatibility (${part.length}).`);
      if (/[#%]/.test(part)) add('review','TENANT_CHARACTERS','Check tenant support for # and %; these are not treated as universally invalid.');
      if (i < parts.length - 1 && part.includes(';')) add('review','OFFICE_FOLDER','A folder contains a semicolon; check Office desktop save compatibility.');
      if (i < parts.length - 1 || isFolder) {
        const fullFolder = parts.slice(0,i+1).join('/');
        const key = fullFolder.toLowerCase();
        if (folders.has(key) && folders.get(key) !== fullFolder) add('review','FOLDER_CASE','A folder appears with different letter casing. Check the destination merge.');
        else folders.set(key, fullFolder);
      }
    }
    const cloudLength = `${target}/${relative}`.length;
    const localLength = root ? `${root}\\${relative.replace(/\//g,'\\')}`.length : null;
    if (cloudLength > 400) add('block','CLOUD_LENGTH',`The proposed decoded cloud path exceeds 400 UTF-16 units (${cloudLength}).`);
    else if (cloudLength >= 380) add('review','CLOUD_HEADROOM',`Only ${400-cloudLength} units remain below the cloud limit. Allow space for future names.`);
    if (localLength !== null && localLength > 260) add('review','DESKTOP_LENGTH',`The proposed local path exceeds the 260-unit desktop compatibility threshold (${localLength}). App behavior varies.`);
    if (localLength !== null && localLength > 520) add('block','SYNC_LENGTH',`The proposed local path exceeds the documented 520-unit OneDrive sync threshold (${localLength}).`);
    if (/\.tmp$/i.test(relative)) add('review','TEMP_FILE','Temporary .tmp files do not normally sync.');
    const key = relative.toLowerCase();
    if (seen.has(key)) {
      const previous = rows[seen.get(key)];
      add('block','DUPLICATE_PATH',`This path duplicates or collides by case with input row ${previous.inputRow}.`);
      if (!previous.findings.some(f=>f.code==='DUPLICATE_PATH')) previous.findings.push({level:'block',code:'DUPLICATE_PATH',message:`Collision with input row ${n+1}.`});
    } else seen.set(key, rows.length);
    const nfc = relative.normalize('NFC').toLowerCase();
    if (normalized.has(nfc) && normalized.get(nfc) !== key) add('review','UNICODE_COLLISION','Two paths become identical after Unicode normalization. Check on the target platform.');
    else normalized.set(nfc,key);
    rows.push({inputRow:n+1,path:relative,cloudLength,localLength,findings});
  }
  for (const row of rows) row.status = row.findings.some(f=>f.level==='block') ? 'block' : row.findings.length ? 'review' : 'clear';
  return {ruleset:RULESET,destination:target,localRoot:root,rows,summary:{total:rows.length,block:rows.filter(r=>r.status==='block').length,review:rows.filter(r=>r.status==='review').length,clear:rows.filter(r=>r.status==='clear').length}};
}
export function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
export function reportHtml(report) {
  const e=escapeHtml;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Ruta Clara path review</title><style>body{font:16px system-ui;max-width:1100px;margin:40px auto;padding:20px;color:#162b36}table{border-collapse:collapse;width:100%}td,th{padding:12px;border:1px solid #aaa;text-align:left;overflow-wrap:anywhere}small{font-size:14px}@media print{body{margin:0}}</style><h1>Ruta Clara · Path review</h1><p>Rules ${e(report.ruleset)} · ${report.summary.total} paths · ${report.summary.block} with blockers · ${report.summary.review} to review.</p><p>Destination: ${e(report.destination)}<br>Local root: ${e(report.localRoot || 'Not checked')}</p><p>Preliminary static checks only. No file contents, permissions, tenant policies, existing destination items or live imports were checked. A clear result is not a migration guarantee. Names below may be confidential; share this report only with authorized recipients.</p><table><thead><tr><th>Input row / path</th><th>Cloud / local units</th><th>Findings</th></tr></thead><tbody>${report.rows.map(r=>`<tr><td>${r.inputRow}: ${e(r.path)}</td><td>${r.cloudLength} / ${r.localLength??'—'}</td><td>${r.findings.length?r.findings.map(f=>`${e(f.level)} · ${e(f.code)}: ${e(f.message)}`).join('<br>'):'No implemented rule triggered'}</td></tr>`).join('')}</tbody></table><p><small>Independent tool. Not affiliated with Microsoft. <a href="${sources.cloud}">Cloud limits</a> · <a href="${sources.names}">Name restrictions</a> · <a href="${sources.desktop}">Desktop path limits</a></small></p></html>`;
}
