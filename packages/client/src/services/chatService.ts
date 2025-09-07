const API_BASE_URL = 'http://localhost:3000';

export interface ChatMessage {
    id: number;
    text: string;
    type: 'sent' | 'received';
    timestamp?: Date;
}

export interface ChatResponse {
    message: string;
    success: boolean;
    error?: string;
}

class ChatService {
    private async makeRequest(endpoint: string, options: RequestInit = {}) {
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers,
                },
                ...options,
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return response;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    async sendMessage(prompt: string): Promise<ChatResponse> {
        try {
            const response = await this.makeRequest('/api/chat-stream', {
                method: 'POST',
                body: JSON.stringify({ prompt }),
            });

            // For non-streaming response, we'll read the entire response
            const text = await response.text();

            return {
                message: text,
                success: true,
            };
        } catch (error) {
            return {
                message: '',
                success: false,
                error:
                    error instanceof Error
                        ? error.message
                        : 'Unknown error occurred',
            };
        }
    }

    async sendMessageStream(
        prompt: string,
        onChunk: (chunk: string) => void
    ): Promise<ChatResponse> {
        try {
            const response = await this.makeRequest('/api/chat-stream', {
                method: 'POST',
                body: JSON.stringify({ prompt }),
            });

            if (!response.body) {
                throw new Error('No response body');
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullMessage = '';

            try {
                while (true) {
                    const { done, value } = await reader.read();

                    if (done) {
                        break;
                    }

                    const chunk = decoder.decode(value, { stream: true });
                    fullMessage += chunk;
                    onChunk(chunk);
                }
            } finally {
                reader.releaseLock();
            }

            return {
                message: fullMessage,
                success: true,
            };
        } catch (error) {
            return {
                message: '',
                success: false,
                error:
                    error instanceof Error
                        ? error.message
                        : 'Unknown error occurred',
            };
        }
    }

    // Helper method to process streaming response
    async processStreamResponse(
        stream: ReadableStream<Uint8Array>
    ): Promise<string> {
        const reader = stream.getReader();
        const decoder = new TextDecoder();
        let fullMessage = '';

        try {
            while (true) {
                const { done, value } = await reader.read();

                if (done) {
                    break;
                }

                const chunk = decoder.decode(value, { stream: true });
                fullMessage += chunk;
            }
        } finally {
            reader.releaseLock();
        }

        return fullMessage;
    }
}

export const chatService = new ChatService();
