// Simple Express API to connect to MySQL for the Atlantis app
// Requires: npm install express mysql2 cors dotenv

const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Configure via environment variables: DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT (optional)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'atlantis',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const normalizeDigits = (value) => typeof value === 'string' ? value.replace(/\D/g, '') : '';
const validatePhone = (phone) => {
  if (!phone) return true;
  const digits = normalizeDigits(phone);
  return digits.length >= 10;
};

app.get('/api/acomodacoes', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM acomodacoes');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar acomodações' });
  }
});

app.put('/api/acomodacoes/:id', async (req, res) => {
  const id = req.params.id;
  const {
    aco_nome,
    aco_descricao,
    aco_cama_solteiro,
    aco_cama_casal,
    aco_suite,
    aco_climatizado,
    aco_diponivel,
    aco_ocupada,
    aco_garagem
  } = req.body;
  try {
    const updates = [];
    const params = [];
    if (typeof aco_nome !== 'undefined') { updates.push('aco_nome = ?'); params.push(aco_nome); }
    if (typeof aco_descricao !== 'undefined') { updates.push('aco_descricao = ?'); params.push(aco_descricao); }
    if (typeof aco_cama_solteiro !== 'undefined') { updates.push('aco_cama_solteiro = ?'); params.push(aco_cama_solteiro); }
    if (typeof aco_cama_casal !== 'undefined') { updates.push('aco_cama_casal = ?'); params.push(aco_cama_casal); }
    if (typeof aco_suite !== 'undefined') { updates.push('aco_suite = ?'); params.push(aco_suite); }
    if (typeof aco_climatizado !== 'undefined') { updates.push('aco_climatizado = ?'); params.push(aco_climatizado ? 1 : 0); }
    if (typeof aco_diponivel !== 'undefined') { updates.push('aco_diponivel = ?'); params.push(aco_diponivel); }
    if (typeof aco_ocupada !== 'undefined') { updates.push('aco_ocupada = ?'); params.push(aco_ocupada); }
    if (typeof aco_garagem !== 'undefined') { updates.push('aco_garagem = ?'); params.push(aco_garagem ? 1 : 0); }
    if (updates.length === 0) return res.status(400).json({ error: 'Nenhum campo para atualizar' });
    params.push(id);
    const sql = `UPDATE acomodacoes SET ${updates.join(', ')} WHERE aco_id = ?`;
    await pool.query(sql, params);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar acomodação' });
  }
});

app.get('/api/clientes', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.cli_id, c.cli_nome, c.cli_cpf, c.cli_rg, c.cli_endereco, c.cli_telefone, c.dep_id,
             d.dep_id AS dep_dep_id, d.dep_nome AS dep_nome, d.dep_cpf AS dep_cpf, d.dep_rg AS dep_rg
      FROM clientes c
      LEFT JOIN dependentes d ON c.dep_id = d.dep_id
    `);
    const mapped = rows.map((row) => ({
      cli_id: row.cli_id,
      cli_nome: row.cli_nome,
      cli_cpf: row.cli_cpf,
      cli_rg: row.cli_rg,
      cli_endereco: row.cli_endereco,
      cli_telefone: row.cli_telefone,
      dep_id: row.dep_id,
      dependente: row.dep_dep_id ? {
        dep_id: row.dep_dep_id,
        dep_nome: row.dep_nome,
        dep_cpf: row.dep_cpf,
        dep_rg: row.dep_rg
      } : null,
    }));
    res.json(mapped);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar clientes' });
  }
});

app.post('/api/clientes', async (req, res) => {
  const { cli_nome, cli_cpf, cli_rg, cli_endereco, cli_telefone, dep_id } = req.body;
  if (!cli_nome || !cli_cpf || !cli_rg) {
    return res.status(400).json({ error: 'Nome, CPF e RG são obrigatórios.' });
  }

  const cpfDigits = normalizeDigits(cli_cpf);
  const rgDigits = normalizeDigits(cli_rg);
  if (cpfDigits.length !== 11) {
    return res.status(400).json({ error: 'CPF deve conter 11 dígitos.' });
  }
  if (rgDigits.length < 7) {
    return res.status(400).json({ error: 'RG deve conter pelo menos 7 dígitos.' });
  }
  if (!validatePhone(cli_telefone)) {
    return res.status(400).json({ error: 'Telefone deve conter pelo menos 10 dígitos.' });
  }

  try {
    const [existing] = await pool.query('SELECT cli_id FROM clientes WHERE cli_cpf = ? OR cli_rg = ?', [cli_cpf, cli_rg]);
    if (existing && existing.length > 0) {
      return res.status(400).json({ error: 'CPF ou RG já cadastrado para outro cliente.' });
    }

    const sql = 'INSERT INTO clientes (cli_nome, cli_cpf, cli_rg, cli_endereco, cli_telefone, dep_id) VALUES (?, ?, ?, ?, ?, ?)';
    const [result] = await pool.query(sql, [cli_nome, cli_cpf, cli_rg, cli_endereco || null, cli_telefone || null, dep_id || null]);
    res.json({ success: true, cli_id: result.insertId });
  } catch (err) {
    console.error(err);
    if (err && (err.code === 'ER_DUP_ENTRY' || err.errno === 1062)) {
      return res.status(400).json({ error: 'CPF ou RG já cadastrado para outro cliente.' });
    }
    res.status(500).json({ error: 'Erro ao cadastrar cliente.' });
  }
});

app.put('/api/clientes/:id', async (req, res) => {
  const id = req.params.id;
  const { cli_nome, cli_cpf, cli_rg, cli_endereco, cli_telefone, dep_id } = req.body;

  if (typeof cli_cpf !== 'undefined') {
    const cpfDigits = normalizeDigits(cli_cpf);
    if (cpfDigits.length !== 11) {
      return res.status(400).json({ error: 'CPF deve conter 11 dígitos.' });
    }
  }
  if (typeof cli_rg !== 'undefined') {
    const rgDigits = normalizeDigits(cli_rg);
    if (rgDigits.length < 7) {
      return res.status(400).json({ error: 'RG deve conter pelo menos 7 dígitos.' });
    }
  }
  if (typeof cli_telefone !== 'undefined' && !validatePhone(cli_telefone)) {
    return res.status(400).json({ error: 'Telefone deve conter pelo menos 10 dígitos.' });
  }

  try {
    if (typeof cli_cpf !== 'undefined' || typeof cli_rg !== 'undefined') {
      const params = [];
      let query = 'SELECT cli_id FROM clientes WHERE (cli_cpf = ? OR cli_rg = ?) AND cli_id != ?';
      params.push(cli_cpf || '', cli_rg || '', id);
      const [existing] = await pool.query(query, params);
      if (existing && existing.length > 0) {
        return res.status(400).json({ error: 'CPF ou RG já cadastrado para outro cliente.' });
      }
    }

    const updates = [];
    const params = [];
    if (typeof cli_nome !== 'undefined') { updates.push('cli_nome = ?'); params.push(cli_nome); }
    if (typeof cli_cpf !== 'undefined') { updates.push('cli_cpf = ?'); params.push(cli_cpf); }
    if (typeof cli_rg !== 'undefined') { updates.push('cli_rg = ?'); params.push(cli_rg); }
    if (typeof cli_endereco !== 'undefined') { updates.push('cli_endereco = ?'); params.push(cli_endereco); }
    if (typeof cli_telefone !== 'undefined') { updates.push('cli_telefone = ?'); params.push(cli_telefone); }
    if (typeof dep_id !== 'undefined') { updates.push('dep_id = ?'); params.push(dep_id); }
    if (updates.length === 0) return res.status(400).json({ error: 'Nenhum campo para atualizar' });
    params.push(id);
    const sql = `UPDATE clientes SET ${updates.join(', ')} WHERE cli_id = ?`;
    await pool.query(sql, params);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    if (err && (err.code === 'ER_DUP_ENTRY' || err.errno === 1062)) {
      return res.status(400).json({ error: 'CPF ou RG já cadastrado para outro cliente.' });
    }
    res.status(500).json({ error: 'Erro ao atualizar cliente.' });
  }
});

app.delete('/api/clientes/:id', async (req, res) => {
  const id = req.params.id;

  try {
    const [checkins] = await pool.query('SELECT 1 FROM chekin WHERE cli_id = ? LIMIT 1', [id]);
    if (checkins && checkins.length > 0) {
      return res.status(400).json({ error: 'Não é possível excluir cliente com check-ins registrados.' });
    }

    await pool.query('DELETE FROM clientes WHERE cli_id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir cliente.' });
  }
});

app.post('/api/dependentes', async (req, res) => {
  const { dep_nome, dep_cpf, dep_rg } = req.body;
  if (!dep_nome || !dep_cpf || !dep_rg) {
    return res.status(400).json({ error: 'Nome, CPF e RG do dependente são obrigatórios.' });
  }

  try {
    const sql = 'INSERT INTO dependentes (dep_nome, dep_cpf, dep_rg) VALUES (?, ?, ?)';
    const [result] = await pool.query(sql, [dep_nome, dep_cpf, dep_rg]);
    res.json({ success: true, dep_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao cadastrar dependente.' });
  }
});

app.get('/api/dependentes', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM dependentes');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar dependentes' });
  }
});

app.post('/api/acomodacoes', async (req, res) => {
  const {
    aco_nome,
    aco_descricao,
    aco_cama_solteiro,
    aco_cama_casal,
    aco_suite,
    aco_climatizado,
    aco_diponivel,
    aco_ocupada,
    aco_garagem
  } = req.body;
  if (!aco_nome || !aco_descricao) {
    return res.status(400).json({ error: 'Nome e descrição da acomodação são obrigatórios.' });
  }
  try {
    const sql = 'INSERT INTO acomodacoes (aco_nome, aco_descricao, aco_cama_solteiro, aco_cama_casal, aco_suite, aco_climatizado, aco_diponivel, aco_ocupada, aco_garagem) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
    const [result] = await pool.query(sql, [
      aco_nome,
      aco_descricao,
      aco_cama_solteiro || 0,
      aco_cama_casal || 0,
      aco_suite || 0,
      aco_climatizado ? 1 : 0,
      aco_diponivel || 0,
      aco_ocupada || 0,
      aco_garagem ? 1 : 0
    ]);
    res.json({ success: true, aco_id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao cadastrar acomodação.' });
  }
});

// Check-ins endpoints
app.get('/api/checkins', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT ch.che_id, ch.che_data_entrada, ch.che_data_saida, ch.dep_id, ch.cli_id, ch.aco_id,
             cl.cli_nome, a.aco_nome
      FROM chekin ch
      LEFT JOIN clientes cl ON ch.cli_id = cl.cli_id
      LEFT JOIN acomodacoes a ON ch.aco_id = a.aco_id
      WHERE ch.che_data_saida IS NULL
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar check-ins' });
  }
});

app.post('/api/checkins/:id/checkout', async (req, res) => {
  const id = req.params.id;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT aco_id FROM chekin WHERE che_id = ?', [id]);
    if (!rows || rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Check-in não encontrado' });
    }
    const acoId = rows[0].aco_id;

    await conn.query('UPDATE chekin SET che_data_saida = NOW() WHERE che_id = ?', [id]);
    await conn.query('UPDATE acomodacoes SET aco_diponivel = aco_diponivel + 1, aco_ocupada = aco_ocupada - 1 WHERE aco_id = ?', [acoId]);

    await conn.commit();
    res.json({ success: true });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Erro ao efetuar check-out' });
  } finally {
    conn.release();
  }
});

// Check-in: insert into chekin and adjust disponibilidade/ocupacao atomically
app.post('/api/checkin', async (req, res) => {
  const { che_data_entrada, che_data_saida, dep_id, cli_id, aco_id } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    // verify availability
    const [acomodacoes] = await conn.query('SELECT aco_diponivel FROM acomodacoes WHERE aco_id = ?', [aco_id]);
    if (!acomodacoes || (acomodacoes.length === 0) || acomodacoes[0].aco_diponivel <= 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'Não há unidades disponíveis dessa acomodação.' });
    }

    const insertSql = `INSERT INTO chekin (che_data_entrada, che_data_saida, dep_id, cli_id, aco_id) VALUES (?, ?, ?, ?, ?)`;
    await conn.query(insertSql, [che_data_entrada, che_data_saida, dep_id || null, cli_id || null, aco_id]);

    // decrement disponiveis and increment ocupada
    await conn.query('UPDATE acomodacoes SET aco_diponivel = aco_diponivel - 1, aco_ocupada = aco_ocupada + 1 WHERE aco_id = ?', [aco_id]);

    await conn.commit();
    res.json({ success: true });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Erro no check-in' });
  } finally {
    conn.release();
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Server running on port ${port}`));
