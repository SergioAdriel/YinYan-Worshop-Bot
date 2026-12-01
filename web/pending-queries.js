/** Cada consulta tiene su clave: una pestaña nunca borra la cola de otra. */
export function pendingQueryStorage(storage, legacyKey = 'yinyan-pending-queries-v1') {
  const prefix = `${legacyKey}:record:`;
  let owned = new Set();
  function read() {
    const records = new Map();
    const legacy = JSON.parse(storage.getItem(legacyKey) || '[]');
    for (const row of Array.isArray(legacy) ? legacy : []) if (row?.id) records.set(row.id, row);
    for (let i=0;i<storage.length;i++) {const key=storage.key(i);if(!key?.startsWith(prefix))continue;const row=JSON.parse(storage.getItem(key));if(row?.id)records.set(row.id,row);}
    const result=[...records.values()].filter(row=>typeof row.id==='string'&&typeof row.text==='string'&&typeof row.response==='string');
    for (const row of result) storage.setItem(prefix+row.id, JSON.stringify(row));
    owned=new Set(result.map(row=>row.id));return result;
  }
  function write(rows) {
    const remaining = new Set(rows.map(row=>row.id));
    for (const row of rows) storage.setItem(prefix+row.id,JSON.stringify(row));
    for (const id of owned) if(!remaining.has(id))storage.removeItem(prefix+id);
    owned=remaining;
    // Compatibilidad con versiones anteriores. Las claves individuales son la copia durable.
    if(rows.length)storage.setItem(legacyKey,JSON.stringify(rows));else storage.removeItem(legacyKey);
  }
  return {read,write};
}
