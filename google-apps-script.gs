// ═══════════════════════════════════════════════════════════
//  ABUELA MARI — Google Apps Script
//  Pega este código en tu Google Sheets:
//  Extensiones → Apps Script → pega esto → Guardar → Implementar
// ═══════════════════════════════════════════════════════════

const SHEET_NAME = 'Pedidos';

const COLUMNS = [
  'ID',
  'Fecha',
  'Estado',
  'Nombre',
  'Teléfono',
  'Email',
  'Dirección',
  'CP',
  'Localidad',
  'Provincia',
  'Método de envío',
  'Artículos',
  'Subtotal (€)',
  'Envío (€)',
  'Total (€)',
  'Notas',
];

const STATUS_LIST = [
  'Pendiente de pago',
  'Pago recibido',
  'Preparando pedido',
  'Enviado',
  'Entregado',
  'Cancelado',
];

// ── Inicializa la hoja si no existe ──────────────────────
function initSheet() {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  let sheet   = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(COLUMNS);

    // Cabecera con estilo
    const header = sheet.getRange(1, 1, 1, COLUMNS.length);
    header.setBackground('#7a5c3e').setFontColor('#ffffff').setFontWeight('bold').setFontSize(11);
    sheet.setFrozenRows(1);

    // Anchos de columna orientativos
    sheet.setColumnWidth(1,  100); // ID
    sheet.setColumnWidth(2,  120); // Fecha
    sheet.setColumnWidth(3,  150); // Estado
    sheet.setColumnWidth(4,  160); // Nombre
    sheet.setColumnWidth(5,  120); // Teléfono
    sheet.setColumnWidth(6,  200); // Email
    sheet.setColumnWidth(7,  220); // Dirección
    sheet.setColumnWidth(8,  80);  // CP
    sheet.setColumnWidth(9,  120); // Localidad
    sheet.setColumnWidth(10, 120); // Provincia
    sheet.setColumnWidth(11, 140); // Método envío
    sheet.setColumnWidth(12, 300); // Artículos
    sheet.setColumnWidth(13, 90);  // Subtotal
    sheet.setColumnWidth(14, 80);  // Envío
    sheet.setColumnWidth(15, 90);  // Total
    sheet.setColumnWidth(16, 220); // Notas
  }
  return sheet;
}

// ── Respuesta JSON con CORS ───────────────────────────────
function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── POST: guardar nuevo pedido ────────────────────────────
function doPost(e) {
  try {
    const order = JSON.parse(e.postData.contents);
    const sheet = initSheet();

    const itemsText = order.items.map(i =>
      `${i.emoji} ${i.name} x${i.qty} (${Number(i.price * i.qty).toFixed(2)}€)`
    ).join(' | ');

    sheet.appendRow([
      order.id,
      new Date(order.date).toLocaleString('es-ES'),
      'Pendiente de pago',
      order.customer.name,
      order.customer.phone,
      order.customer.email,
      order.customer.address || '—',
      order.customer.cp      || '—',
      order.customer.city    || '—',
      order.customer.prov    || '—',
      order.shippingLabel,
      itemsText,
      Number(order.subtotal).toFixed(2),
      Number(order.shippingCost).toFixed(2),
      Number(order.total).toFixed(2),
      order.notes || '—',
    ]);

    // Color de fila según estado inicial
    const lastRow = sheet.getLastRow();
    colorRow(sheet, lastRow, 'Pendiente de pago');

    return jsonResponse({ success: true });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  }
}

// ── GET: leer pedidos o actualizar estado ─────────────────
function doGet(e) {
  try {
    const action = e.parameter.action || 'getOrders';

    if (action === 'updateStatus') {
      return updateStatus(e.parameter.orderId, e.parameter.status);
    }

    // Devuelve todos los pedidos
    const sheet  = initSheet();
    const data   = sheet.getDataRange().getValues();
    if (data.length <= 1) return jsonResponse({ success: true, orders: [] });

    const headers = data[0];
    const orders  = data.slice(1).map((row, idx) => {
      const obj = { _row: idx + 2 };
      headers.forEach((h, i) => { obj[h] = row[i]; });
      return obj;
    }).reverse(); // más recientes primero

    return jsonResponse({ success: true, orders });
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  }
}

// ── Actualiza el estado de un pedido ─────────────────────
function updateStatus(orderId, newStatus) {
  const sheet = initSheet();
  const data  = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(orderId)) {
      sheet.getRange(i + 1, 3).setValue(newStatus); // columna Estado = col 3
      colorRow(sheet, i + 1, newStatus);
      return jsonResponse({ success: true });
    }
  }
  return jsonResponse({ success: false, error: 'Pedido no encontrado' });
}

// ── Colorea la fila según el estado ──────────────────────
function colorRow(sheet, rowNum, status) {
  const colors = {
    'Pendiente de pago':  '#fff8e1',
    'Pago recibido':      '#e3f2fd',
    'Preparando pedido':  '#f3e5f5',
    'Enviado':            '#e0f7fa',
    'Entregado':          '#e8f5e9',
    'Cancelado':          '#fce4ec',
  };
  const bg = colors[status] || '#ffffff';
  const lastCol = COLUMNS.length;
  sheet.getRange(rowNum, 1, 1, lastCol).setBackground(bg);
}
