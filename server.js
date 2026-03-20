const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

// Middleware
app.use(cors()); // Permite requisições de diferentes origens
app.use(bodyParser.json()); // Para parsear JSON
app.use(bodyParser.urlencoded({ extended: true })); // Para parsear formulários

// Configuração da conexão com MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root', // ALTERE PARA SUA SENHA DO MYSQL
    database: 'financeiro'
});

// Conectar ao MySQL
db.connect((err) => {
    if (err) {
        console.error('Erro ao conectar ao MySQL:', err);
        return;
    }
    console.log('✅ Conectado ao MySQL com sucesso!');
});

// ============= ROTAS =============

// Rota de teste
app.get('/', (req, res) => {
    res.json({ mensagem: 'API do Sistema Financeiro funcionando!' });
});

// Rota de Login
app.post('/login', (req, res) => {
    const { email, senha } = req.body;
    
    console.log('Tentativa de login:', email); // Log para debug
    
    if (!email || !senha) {
        return res.status(400).json({ 
            sucesso: false, 
            mensagem: 'Email e senha são obrigatórios' 
        });
    }
    
    db.query(
        'SELECT id, nome, email FROM usuarios WHERE email = ? AND senha = ?',
        [email, senha],
        (err, results) => {
            if (err) {
                console.error('Erro no login:', err);
                return res.status(500).json({ 
                    sucesso: false, 
                    mensagem: 'Erro no servidor' 
                });
            }
            
            if (results.length > 0) {
                res.json({ 
                    sucesso: true, 
                    usuario: results[0],
                    mensagem: 'Login realizado com sucesso!' 
                });
            } else {
                res.status(401).json({ 
                    sucesso: false, 
                    mensagem: 'Email ou senha inválidos' 
                });
            }
        }
    );
});

// Rota de Cadastro de Usuário
app.post('/usuario', (req, res) => {
    const { nome, email, senha } = req.body;
    
    console.log('Tentativa de cadastro:', email); // Log para debug
    
    if (!nome || !email || !senha) {
        return res.status(400).json({ 
            sucesso: false, 
            mensagem: 'Todos os campos são obrigatórios' 
        });
    }
    
    db.query(
        'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
        [nome, email, senha],
        (err, result) => {
            if (err) {
                console.error('Erro no cadastro:', err);
                
                // Verificar se é erro de email duplicado
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ 
                        sucesso: false, 
                        mensagem: 'Este email já está cadastrado' 
                    });
                }
                
                return res.status(500).json({ 
                    sucesso: false, 
                    mensagem: 'Erro ao cadastrar usuário' 
                });
            }
            
            res.json({ 
                sucesso: true, 
                mensagem: 'Usuário cadastrado com sucesso!',
                id: result.insertId
            });
        }
    );
});

// Rota para listar contas do usuário
app.get('/contas/:usuarioId', (req, res) => {
    const usuarioId = req.params.usuarioId;
    
    console.log('Buscando contas do usuário:', usuarioId); // Log para debug
    
    db.query(
        'SELECT * FROM contas WHERE usuario_id = ? ORDER BY data_vencimento DESC',
        [usuarioId],
        (err, results) => {
            if (err) {
                console.error('Erro ao buscar contas:', err);
                return res.status(500).json({ 
                    sucesso: false, 
                    mensagem: 'Erro ao buscar contas' 
                });
            }
            
            res.json(results);
        }
    );
});

// Rota para cadastrar conta
app.post('/contas', (req, res) => {
    const { descricao, valor, tipo, usuario_id, data_vencimento } = req.body;
    
    console.log('Cadastrando nova conta:', { descricao, valor, tipo, usuario_id }); // Log para debug
    
    if (!descricao || !valor || !tipo || !usuario_id) {
        return res.status(400).json({ 
            sucesso: false, 
            mensagem: 'Descrição, valor, tipo e usuário são obrigatórios' 
        });
    }
    
    db.query(
        'INSERT INTO contas (descricao, valor, tipo, usuario_id, data_vencimento) VALUES (?, ?, ?, ?, ?)',
        [descricao, valor, tipo, usuario_id, data_vencimento || null],
        (err, result) => {
            if (err) {
                console.error('Erro ao cadastrar conta:', err);
                return res.status(500).json({ 
                    sucesso: false, 
                    mensagem: 'Erro ao cadastrar conta' 
                });
            }
            
            res.json({ 
                sucesso: true, 
                mensagem: 'Conta cadastrada com sucesso!',
                id: result.insertId
            });
        }
    );
});

// Rota para excluir conta
app.delete('/contas/:id', (req, res) => {
    const id = req.params.id;
    
    console.log('Excluindo conta:', id); // Log para debug
    
    db.query(
        'DELETE FROM contas WHERE id = ?',
        [id],
        (err, result) => {
            if (err) {
                console.error('Erro ao excluir conta:', err);
                return res.status(500).json({ 
                    sucesso: false, 
                    mensagem: 'Erro ao excluir conta' 
                });
            }
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ 
                    sucesso: false, 
                    mensagem: 'Conta não encontrada' 
                });
            }
            
            res.json({ 
                sucesso: true, 
                mensagem: 'Conta excluída com sucesso!' 
            });
        }
    );
});

// Rota para atualizar status da conta (opcional)
app.put('/contas/:id/status', (req, res) => {
    const id = req.params.id;
    const { status } = req.body;
    
    db.query(
        'UPDATE contas SET status = ? WHERE id = ?',
        [status, id],
        (err, result) => {
            if (err) {
                console.error('Erro ao atualizar status:', err);
                return res.status(500).json({ 
                    sucesso: false, 
                    mensagem: 'Erro ao atualizar status' 
                });
            }
            
            res.json({ 
                sucesso: true, 
                mensagem: 'Status atualizado com sucesso!' 
            });
        }
    );
});

// Iniciar servidor
app.listen(port, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${port}`);
    console.log(`📝 Teste a API: http://localhost:${port}`);
});