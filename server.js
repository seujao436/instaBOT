require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const geminiService = require('./services/geminiService');
const ChatManager = require('./services/chatManager');
const authMiddleware = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Inicializar gerenciador de chats
const chatManager = new ChatManager();

// Middlewares - ORDEM IMPORTANTE!
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Mudado para false para desenvolvimento local
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 horas
  }
}));
app.use(express.static('public'));

// ============================================
// ROTAS PÚBLICAS
// ============================================

// Keep-alive
app.get('/ping', (req, res) => {
  res.json({ status: 'alive', timestamp: new Date().toISOString() });
});

// Página de login
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Página principal (chat público)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============================================
// AUTENTICAÇÃO
// ============================================

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  console.log('Tentativa de login:', username);
  console.log('Esperado:', process.env.ADMIN_USERNAME, process.env.ADMIN_PASSWORD);

  if (username === process.env.ADMIN_USERNAME &&
      password === process.env.ADMIN_PASSWORD) {
    req.session.authenticated = true;
    req.session.username = username;

    // Salvar sessão explicitamente antes de responder
    req.session.save((err) => {
      if (err) {
        console.error('Erro ao salvar sessão:', err);
        return res.status(500).json({
          success: false,
          message: 'Erro ao criar sessão'
        });
      }

      console.log('Login bem-sucedido para:', username);
      res.json({
        success: true,
        message: 'Login realizado com sucesso',
        redirectTo: '/admin'
      });
    });
  } else {
    console.log('Credenciais inválidas');
    res.status(401).json({
      success: false,
      message: 'Credenciais inválidas'
    });
  }
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true, message: 'Logout realizado' });
});

app.get('/api/auth/check', (req, res) => {
  res.json({ 
    authenticated: req.session.authenticated || false,
    username: req.session.username || null
  });
});

// ============================================
// ROTAS DO CHAT PÚBLICO
// ============================================

app.post('/api/chat', async (req, res) => {
  try {
    const { message, userId = 'anonymous', username = 'Usuário' } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Mensagem é obrigatória' });
    }

    // Verificar se usuário está bloqueado
    if (chatManager.isUserBlocked(userId)) {
      return res.status(403).json({ 
        error: 'Você foi bloqueado pelo administrador',
        blocked: true
      });
    }

    // Verificar se chat está permitido
    if (!chatManager.isChatAllowed(userId)) {
      return res.status(403).json({ 
        error: 'Chat não autorizado. Aguarde aprovação do administrador.',
        needsApproval: true
      });
    }

    // Registrar usuário se novo
    chatManager.registerUser(userId, username);

    // Obter histórico
    const history = chatManager.getChatHistory(userId);

    // Enviar para Gemini
    const response = await geminiService.sendMessage(message, history);

    // Salvar mensagens
    chatManager.addMessage(userId, 'user', message, username);
    chatManager.addMessage(userId, 'bot', response, 'Bot');

    res.json({ 
      response, 
      timestamp: new Date().toISOString(),
      userId 
    });

  } catch (error) {
    console.error('Erro no chat:', error);
    res.status(500).json({ 
      error: 'Erro ao processar mensagem',
      details: error.message 
    });
  }
});

// ============================================
// ROTAS ADMIN (PROTEGIDAS)
// ============================================

// Painel admin
app.get('/admin', authMiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Listar todos os chats
app.get('/api/admin/chats', authMiddleware, (req, res) => {
  const chats = chatManager.getAllChats();
  res.json(chats);
});

// Obter detalhes de um chat específico
app.get('/api/admin/chats/:userId', authMiddleware, (req, res) => {
  const { userId } = req.params;
  const chat = chatManager.getChatDetails(userId);
  
  if (!chat) {
    return res.status(404).json({ error: 'Chat não encontrado' });
  }
  
  res.json(chat);
});

// Permitir chat
app.post('/api/admin/chats/:userId/allow', authMiddleware, (req, res) => {
  const { userId } = req.params;
  chatManager.allowChat(userId);
  res.json({ success: true, message: 'Chat permitido', userId });
});

// Bloquear usuário
app.post('/api/admin/chats/:userId/block', authMiddleware, (req, res) => {
  const { userId } = req.params;
  const { reason = 'Sem motivo especificado' } = req.body;
  chatManager.blockUser(userId, reason);
  res.json({ success: true, message: 'Usuário bloqueado', userId, reason });
});

// Desbloquear usuário
app.post('/api/admin/chats/:userId/unblock', authMiddleware, (req, res) => {
  const { userId } = req.params;
  chatManager.unblockUser(userId);
  res.json({ success: true, message: 'Usuário desbloqueado', userId });
});

// Deletar chat
app.delete('/api/admin/chats/:userId', authMiddleware, (req, res) => {
  const { userId } = req.params;
  chatManager.deleteChat(userId);
  res.json({ success: true, message: 'Chat deletado', userId });
});

// Obter estatísticas
app.get('/api/admin/stats', authMiddleware, (req, res) => {
  const stats = chatManager.getStats();
  res.json(stats);
});

// Limpar todos os chats
app.post('/api/admin/clear-all', authMiddleware, (req, res) => {
  chatManager.clearAll();
  res.json({ success: true, message: 'Todos os chats foram limpos' });
});

// Buscar mensagens
app.get('/api/admin/search', authMiddleware, (req, res) => {
  const { query } = req.query;
  const results = chatManager.searchMessages(query);
  res.json(results);
});

// Exportar dados
app.get('/api/admin/export', authMiddleware, (req, res) => {
  const data = chatManager.exportData();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename=chat-export.json');
  res.send(JSON.stringify(data, null, 2));
});

// Status do servidor
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    model: 'gemini-2.0-flash-lite',
    activeChats: chatManager.getActiveChatsCount(),
    totalMessages: chatManager.getTotalMessages(),
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Keep-alive automático
setInterval(() => {
  console.log('[Keep-Alive]', new Date().toISOString());
}, 14 * 60 * 1000);

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`🤖 Bot Instagram + Gemini 2.0 Flash-Lite`);
  console.log(`👨‍💼 Painel Admin: http://localhost:${PORT}/admin`);
  console.log(`🔐 Login: ${process.env.ADMIN_USERNAME}`);
});
