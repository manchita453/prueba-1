const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');

let mainWindow;

function getExcelPath() {
  const devPath = path.join(__dirname, 'resources', 'data.xlsx');
  if (fs.existsSync(devPath)) return devPath;
  return path.join(process.resourcesPath, 'resources', 'data.xlsx');
}

function createWindow() {
  const excelPath = getExcelPath();
  if (!fs.existsSync(excelPath)) {
    console.error('Archivo no encontrado:', excelPath);
    return;
  }
  const fileBuffer = fs.readFileSync(excelPath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer', cellStyles: true });

  let tabsHtml = '';
  let sheetsHtml = '';
  workbook.SheetNames.forEach((sheetName, index) => {
    const sheet = workbook.Sheets[sheetName];
    const sheetContent = XLSX.utils.sheet_to_html(sheet, { editable: false });
    const activeClass = index === 0 ? 'active' : '';
    tabsHtml += '<button class="tab-btn ' + activeClass + '" onclick="openSheet(\'' + sheetName.replace(/'/g, "\\'") + '\')">' + sheetName + '</button>';
    sheetsHtml += '<div id="' + sheetName + '" class="sheet-content ' + activeClass + '">' + sheetContent + '</div>';
  });

  mainWindow = new BrowserWindow({
    width: 1240,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: { nodeIntegration: false, contextIsolation: true },
    title: 'fray martin nuevo'
  });

  const content = '<!DOCTYPE html><html><head><meta charset="UTF-8">' +
    '<title>fray martin nuevo</title>' +
    '<style>' +
    '* { box-sizing: border-box; -webkit-font-smoothing: antialiased; }' +
    'body { font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", Arial, sans-serif; background: #f2f2f7; margin: 0; padding: 16px; }' +
    '.toolbar { background: white; padding: 12px 18px; border-radius: 10px; margin-bottom: 12px; box-shadow: 0 2px 5px rgba(0,0,0,0.06); display: flex; gap: 12px; align-items: center; }' +
    '.app-title { font-weight: 600; font-size: 15px; color: #1c1c1e; margin-right: auto; }' +
    '.badge { font-size: 11px; background: #e5f6eb; color: #166534; padding: 3px 8px; border-radius: 12px; font-weight: 500; }' +
    '.search-box input { padding: 6px 12px; border-radius: 6px; border: 1px solid #d1d1d6; font-size: 13px; outline: none; }' +
    'button.btn { padding: 7px 15px; border: none; border-radius: 6px; background: #007aff; color: white; cursor: pointer; font-size: 13px; font-weight: 500; }' +
    'button.btn:hover { background: #0056cc; }' +
    '.tabs { display: flex; gap: 4px; border-bottom: 1px solid #d1d1d6; background: #e5e5ea; padding: 6px 8px 0 8px; border-radius: 10px 10px 0 0; overflow-x: auto; }' +
    '.tab-btn { padding: 8px 16px; border: 1px solid transparent; background: transparent; cursor: pointer; border-radius: 6px 6px 0 0; font-size: 13px; color: #636366; }' +
    '.tab-btn.active { background: white; color: #007aff; font-weight: 600; border-color: #d1d1d6 #d1d1d6 white #d1d1d6; }' +
    '.sheet-wrapper { background: white; border-radius: 0 0 10px 10px; padding: 16px; box-shadow: 0 3px 8px rgba(0,0,0,0.06); overflow: auto; max-height: calc(100vh - 160px); }' +
    '.sheet-content { display: none; }' +
    '.sheet-content.active { display: block; }' +
    'table { border-collapse: collapse; width: 100%; font-size: 13px; }' +
    'td, th { border: 1px solid #e5e5ea; padding: 6px 10px; text-align: left; }' +
    'th { background: #f2f2f7; font-weight: 600; color: #3a3a3c; }' +
    'tr:hover td { background: #f9f9fb; }' +
    'td.found { background: #ffeb3b !important; font-weight: bold; }' +
    '</style>' +
    '<script>' +
    'function openSheet(name) {' +
    '  document.querySelectorAll(".sheet-content").forEach(el => el.classList.remove("active"));' +
    '  document.querySelectorAll(".tab-btn").forEach(el => el.classList.remove("active"));' +
    '  document.getElementById(name).classList.add("active");' +
    '  event.target.classList.add("active");' +
    '}' +
    'function searchData(q) {' +
    '  const query = q.toLowerCase().trim();' +
    '  document.querySelectorAll("td").forEach(td => {' +
    '    if (query && td.textContent.toLowerCase().includes(query)) {' +
    '      td.classList.add("found");' +
    '    } else {' +
    '      td.classList.remove("found");' +
    '    }' +
    '  });' +
    '}' +
    '</script>' +
    '</head><body>' +
    '<div class="toolbar">' +
    '  <span class="app-title">fray martin nuevo</span>' +
    '  <span class="badge">macOS Universal</span>' +
    '  <div class="search-box"><input type="text" placeholder="Buscar..." oninput="searchData(this.value)"></div>' +
    '  <button class="btn" onclick="window.print()">Imprimir</button>' +
    '</div>' +
    '<div class="tabs">' + tabsHtml + '</div>' +
    '<div class="sheet-wrapper">' + sheetsHtml + '</div>' +
    '</body></html>';

  mainWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(content));
  mainWindow.webContents.on('devtools-opened', () => mainWindow.webContents.closeDevTools());
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });