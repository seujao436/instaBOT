const { v4: uuidv4 } = require('uuid');

class ChatManager {
  constructor() {
    this.chats = new Map(); // userId -> chat data
    this.blockedUsers = new Set();
    this.allowedChats = new Set();
    this.autoAllowNewChats = true; // Permitir novos chats automaticamente
  }

  registerUser(userId, username) {
    if (!this.chats.has(userId)) {
      this.chats.set(userId, {
        userId,
        username,
        messages: [],
        createdAt: new Date().toISOString(),
        lastActivity: new Date().toISOString(),
        status: this.autoAllowNewChats ? 'allowed' : 'pending',
        messageCount: 0
      });

      if (this.autoAllowNewChats) {
        this.allowedChats.add(userId);
      }
    }
  }

  addMessage(userId, role, content, senderName) {
    const chat = this.chats.get(userId);
    if (!chat) return;

    const message = {
      id: uuidv4(),
      role,
      content,
      senderName,
      timestamp: new Date().toISOString()
    };

    chat.messages.push(message);
    chat.lastActivity = new Date().toISOString();
    chat.messageCount++;

    // Limitar histórico a 100 mensagens por chat
    if (chat.messages.length > 100) {
      chat.messages = chat.messages.slice(-100);
    }
  }

  getChatHistory(userId) {
    const chat = this.chats.get(userId);
    if (!chat) return [];

    return chat.messages.map(msg => ({
      role: msg.role === 'bot' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));
  }

  isUserBlocked(userId) {
    return this.blockedUsers.has(userId);
  }

  isChatAllowed(userId) {
    return this.allowedChats.has(userId) || this.autoAllowNewChats;
  }

  allowChat(userId) {
    this.allowedChats.add(userId);
    const chat = this.chats.get(userId);
    if (chat) {
      chat.status = 'allowed';
    }
  }

  blockUser(userId, reason = '') {
    this.blockedUsers.add(userId);
    this.allowedChats.delete(userId);
    
    const chat = this.chats.get(userId);
    if (chat) {
      chat.status = 'blocked';
      chat.blockReason = reason;
      chat.blockedAt = new Date().toISOString();
    }
  }

  unblockUser(userId) {
    this.blockedUsers.delete(userId);
    
    const chat = this.chats.get(userId);
    if (chat) {
      chat.status = 'allowed';
      delete chat.blockReason;
      delete chat.blockedAt;
    }
  }

  deleteChat(userId) {
    this.chats.delete(userId);
    this.allowedChats.delete(userId);
    this.blockedUsers.delete(userId);
  }

  getChatDetails(userId) {
    return this.chats.get(userId);
  }

  getAllChats() {
    return Array.from(this.chats.values()).map(chat => ({
      userId: chat.userId,
      username: chat.username,
      status: chat.status,
      messageCount: chat.messageCount,
      lastActivity: chat.lastActivity,
      createdAt: chat.createdAt,
      blockReason: chat.blockReason || null
    })).sort((a, b) => 
      new Date(b.lastActivity) - new Date(a.lastActivity)
    );
  }

  getStats() {
    const chats = Array.from(this.chats.values());
    
    return {
      totalChats: chats.length,
      activeChats: chats.filter(c => c.status === 'allowed').length,
      blockedChats: chats.filter(c => c.status === 'blocked').length,
      pendingChats: chats.filter(c => c.status === 'pending').length,
      totalMessages: chats.reduce((sum, c) => sum + c.messageCount, 0),
      averageMessagesPerChat: chats.length > 0 
        ? (chats.reduce((sum, c) => sum + c.messageCount, 0) / chats.length).toFixed(2)
        : 0
    };
  }

  searchMessages(query) {
    if (!query) return [];

    const results = [];
    const searchTerm = query.toLowerCase();

    for (const [userId, chat] of this.chats) {
      const matchingMessages = chat.messages.filter(msg =>
        msg.content.toLowerCase().includes(searchTerm)
      );

      if (matchingMessages.length > 0) {
        results.push({
          userId,
          username: chat.username,
          matches: matchingMessages.length,
          messages: matchingMessages
        });
      }
    }

    return results;
  }

  getActiveChatsCount() {
    return this.allowedChats.size;
  }

  getTotalMessages() {
    return Array.from(this.chats.values())
      .reduce((sum, chat) => sum + chat.messageCount, 0);
  }

  clearAll() {
    this.chats.clear();
    this.blockedUsers.clear();
    this.allowedChats.clear();
  }

  exportData() {
    return {
      exportDate: new Date().toISOString(),
      chats: Array.from(this.chats.entries()).map(([userId, chat]) => ({
        userId,
        ...chat
      })),
      stats: this.getStats()
    };
  }
}

module.exports = ChatManager;
