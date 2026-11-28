const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
let pool = null;
let localFile = path.join(__dirname, '..', 'data', 'local-store.json');
let state = { questions: [], scenarios: [], rooms: [], results: [] };

async function initDb() {
  if (process.env.DATABASE_URL) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : undefined });
    await pool.query(`CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY CHECK (id=1), payload JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT NOW())`);
    const r = await pool.query('SELECT payload FROM app_state WHERE id=1');
    if (r.rowCount) state = normalize(r.rows[0].payload);
    else {
      state = normalize(loadLocal());
      await pool.query('INSERT INTO app_state(id,payload) VALUES(1,$1)', [state]);
    }
    console.log('Storage: PostgreSQL');
  } else {
    state = normalize(loadLocal());
    console.log('Storage: local JSON (development only)');
  }
  return state;
}
function normalize(s) { return { questions: Array.isArray(s?.questions)?s.questions:[], scenarios:Array.isArray(s?.scenarios)?s.scenarios:[], rooms:Array.isArray(s?.rooms)?s.rooms:[], results:Array.isArray(s?.results)?s.results:[] }; }
function loadLocal() { try { return JSON.parse(fs.readFileSync(localFile,'utf8')); } catch { return { questions:[],scenarios:[],rooms:[],results:[] }; } }
async function saveState() {
  if (pool) await pool.query('INSERT INTO app_state(id,payload,updated_at) VALUES(1,$1,NOW()) ON CONFLICT(id) DO UPDATE SET payload=EXCLUDED.payload,updated_at=NOW()', [state]);
  else { fs.mkdirSync(path.dirname(localFile),{recursive:true}); fs.writeFileSync(localFile+'.tmp',JSON.stringify(state,null,2)); fs.renameSync(localFile+'.tmp',localFile); }
}
function getState() { return state; }
module.exports = { initDb, saveState, getState };
