import { useState, useRef, useEffect } from 'react';
import './App.css';
import { chatService } from './services/chatService';
import type { ChatMessage } from './services/chatService';

// Using ChatMessage from service instead of local interface

// interface User {
//   id: number;
//   name: string;
//   status: string;
//   avatar: string;
// }

// const users: User[] = [
//   { id: 1, name: 'Alex Morgan', status: 'Online now', avatar: 'A' },
//   { id: 2, name: 'Sarah Lin', status: '5m ago', avatar: 'S' },
//   { id: 3, name: 'Ryan Park', status: 'Yesterday', avatar: 'R' },
// ];

const emojis = [
    '😊',
    '😂',
    '😍',
    '🎉',
    '🚀',
    '🌈',
    '🔥',
    '💯',
    '🙏',
    '👏',
    '🍕',
    '🎮',
];

// Removed replies array since we're using real API responses

function App() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [messageInput, setMessageInput] = useState('');
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [streamingMessageId, setStreamingMessageId] = useState<number | null>(
        null
    );
    //   const [selectedUser, setSelectedUser] = useState(users[0]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const emojiPickerRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Remove the old typing indicator effect since we'll handle it differently

    const sendMessage = async () => {
        const text = messageInput.trim();
        if (!text || isLoading) return;

        setIsLoading(true);

        // Add user message immediately
        const userMessage: ChatMessage = {
            id: Date.now(),
            text,
            type: 'sent',
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setMessageInput('');

        // Create AI message placeholder for streaming
        const aiMessageId = Date.now() + 1;
        const aiMessage: ChatMessage = {
            id: aiMessageId,
            text: '',
            type: 'received',
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, aiMessage]);
        setStreamingMessageId(aiMessageId);

        try {
            // Use streaming API
            await chatService.sendMessageStream(text, (chunk: string) => {
                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === aiMessageId
                            ? { ...msg, text: msg.text + chunk }
                            : msg
                    )
                );
            });
        } catch (error) {
            console.error('Error sending message:', error);
            // Update the AI message with error text
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === aiMessageId
                        ? {
                              ...msg,
                              text: 'Sorry, I encountered an error. Please try again.',
                          }
                        : msg
                )
            );
        } finally {
            setIsLoading(false);
            setStreamingMessageId(null);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    };

    const addEmoji = (emoji: string) => {
        setMessageInput((prev) => prev + emoji);
        setShowEmojiPicker(false);
    };

    const handleClickOutside = (e: MouseEvent) => {
        if (
            emojiPickerRef.current &&
            !emojiPickerRef.current.contains(e.target as Node)
        ) {
            setShowEmojiPicker(false);
        }
    };

    useEffect(() => {
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            {/* Sidebar */}
            {/* <div className="sidebar">
        <div className="sidebar-header">💬 Chats</div>
        {users.map((user) => (
          <div 
            key={user.id} 
            className={`user ${selectedUser.id === user.id ? 'selected' : ''}`}
            onClick={() => setSelectedUser(user)}
          >
            <div className="avatar">{user.avatar}</div>
            <div className="user-info">
              <h4>{user.name}</h4>
              <p>{user.status}</p>
            </div>
          </div>
        ))}
      </div> */}

            {/* Main Chat Area */}
            <div className="chat-container">
                <div className="chat-header">
                    <div className="avatar">{'MH'}</div>
                    <h3>{'Muzzamil Hassan'}</h3>
                </div>

                <div className="chat-messages">
                    {messages.length === 0 ? (
                        <div className="welcome-message">
                            <div className="welcome-avatar">🤖</div>
                            <h3>Welcome to AI Chat!</h3>
                            <p>
                                Start a conversation by typing a message below.
                                I'm here to help you with any questions or just
                                have a friendly chat!
                            </p>
                            <div className="suggestion-chips">
                                <button
                                    className="suggestion-chip"
                                    onClick={() =>
                                        setMessageInput('Hello! How are you?')
                                    }
                                >
                                    👋 Say Hello
                                </button>
                                <button
                                    className="suggestion-chip"
                                    onClick={() =>
                                        setMessageInput('Tell me a joke')
                                    }
                                >
                                    😄 Tell me a joke
                                </button>
                                <button
                                    className="suggestion-chip"
                                    onClick={() =>
                                        setMessageInput(
                                            'What can you help me with?'
                                        )
                                    }
                                >
                                    ❓ What can you help with?
                                </button>
                            </div>
                        </div>
                    ) : (
                        messages.map((message) => (
                            <div
                                key={message.id}
                                className={`message ${message.type} ${streamingMessageId === message.id ? 'streaming' : ''}`}
                            >
                                <div className="message-content">
                                    {message.text}
                                </div>
                                {message.timestamp && (
                                    <div className="message-time">
                                        {message.timestamp.toLocaleTimeString(
                                            [],
                                            {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            }
                                        )}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div
                    ref={emojiPickerRef}
                    className={`emoji-picker ${showEmojiPicker ? 'active' : ''}`}
                >
                    {emojis.map((emoji, index) => (
                        <div
                            key={index}
                            className="emoji"
                            onClick={() => addEmoji(emoji)}
                        >
                            {emoji}
                        </div>
                    ))}
                </div>

                <div className="chat-input">
                    <button
                        className="emoji-btn"
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        disabled={isLoading}
                    >
                        😊
                    </button>
                    <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder={
                            isLoading ? 'Sending...' : 'Type a message...'
                        }
                        disabled={isLoading}
                    />
                    <button
                        className="send-btn"
                        onClick={sendMessage}
                        disabled={isLoading || !messageInput.trim()}
                        style={{
                            opacity:
                                isLoading || !messageInput.trim() ? 0.5 : 1,
                            cursor:
                                isLoading || !messageInput.trim()
                                    ? 'not-allowed'
                                    : 'pointer',
                        }}
                    >
                        {isLoading ? '⏳' : '➤'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default App;
