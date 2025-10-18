# 🎛️ Bot Instagram + Painel Admin Completo

Sistema completo de bot com Gemini 2.0 Flash-Lite e painel administrativo para gerenciamento total de chats.

## 🎯 Recursos

### Bot
- ✅ Chat inteligente com Gemini 2.0 Flash-Lite
- ✅ Histórico de conversas por usuário
- ✅ Sistema de permissões

### Painel Admin
- ✅ Dashboard com estatísticas em tempo real
- ✅ Gerenciamento completo de chats
- ✅ Permitir/Bloquear usuários
- ✅ Visualizar histórico de mensagens
- ✅ Busca de mensagens
- ✅ Exportar dados em JSON
- ✅ Sistema de autenticação

## 📁 Estrutura do Projeto

```
instagram-bot-admin/
├── package.json
├── .env.example
├── server.js
├── middleware/
│   └── auth.js
├── services/
│   ├── geminiService.js
│   └── chatManager.js
├── public/
│   ├── index.html
│   ├── admin.html
│   ├── login.html
│   └── assets/
└── README.md
```

## 🚀 Instalação

1. Clone o repositório
2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
   - Copie `.env.example` para `.env`
   - Configure suas credenciais:
     - `GEMINI_API_KEY` - Sua chave da API Gemini
     - `ADMIN_USERNAME` - Usuário admin
     - `ADMIN_PASSWORD` - Senha admin
     - `SESSION_SECRET` - Secret para sessões
     - `PORT` - Porta do servidor (padrão: 3000)

4. Inicie o servidor:
```bash
npm start
```

## 🔑 Acesso

- **Chat Público**: `http://localhost:3000/`
- **Painel Admin**: `http://localhost:3000/admin`
- **Login**: `http://localhost:3000/login`

## 🚀 Deploy no Render

1. Crie um novo Web Service no Render.com
2. Conecte seu repositório
3. Configure as variáveis de ambiente:
   - `GEMINI_API_KEY`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET`
   - `NODE_ENV=production`

4. Deploy automático!

## 📊 Funcionalidades Admin

- **Dashboard**: Visualize estatísticas em tempo real
- **Permitir Chat**: Liberar conversa com usuário
- **Bloquear**: Impedir acesso permanente com motivo
- **Ver Detalhes**: Histórico completo de mensagens
- **Buscar**: Encontrar mensagens específicas
- **Exportar**: Backup completo em JSON
- **Limpar**: Remover todos os dados

## 🛠️ Tecnologias

- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **Gemini 2.0 Flash-Lite** - IA Conversacional
- **Express-Session** - Gerenciamento de sessões
- **UUID** - Geração de IDs únicos

## 📝 API Endpoints

### Públicos
- `GET /` - Chat público
- `GET /login` - Página de login
- `POST /api/chat` - Enviar mensagem
- `GET /api/status` - Status do servidor

### Admin (requer autenticação)
- `GET /admin` - Painel administrativo
- `GET /api/admin/chats` - Listar todos os chats
- `GET /api/admin/chats/:userId` - Detalhes de um chat
- `POST /api/admin/chats/:userId/allow` - Permitir chat
- `POST /api/admin/chats/:userId/block` - Bloquear usuário
- `POST /api/admin/chats/:userId/unblock` - Desbloquear usuário
- `DELETE /api/admin/chats/:userId` - Deletar chat
- `GET /api/admin/stats` - Estatísticas
- `GET /api/admin/search` - Buscar mensagens
- `GET /api/admin/export` - Exportar dados
- `POST /api/admin/clear-all` - Limpar tudo

## 🔐 Segurança

- Autenticação baseada em sessão
- Middleware de proteção de rotas admin
- Variáveis de ambiente para credenciais
- Cookies seguros em produção

## 📄 Licença

Este projeto está disponível para uso livre.

## 👨‍💻 Desenvolvimento

Para desenvolvimento com auto-reload:
```bash
npm run dev
```

Requer `nodemon` instalado globalmente ou como dev dependency.

---

Desenvolvido com ❤️ usando Gemini 2.0 Flash-Lite
