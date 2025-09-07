import express from 'express';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const token = process.env.OPEN_AI_KEY;
const endpoint = process.env.END_POIENT;
const model = 'openai/gpt-4.1';
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const client = new OpenAI({
    baseURL: endpoint,
    apiKey: token,
});

app.get('/', (req, res) => {
    res.send('Hello via Express!');
});

let lastpreviousresponse: string | null = null;
app.post('/api/chat-stream', async (req, res) => {
    try {
        const { prompt } = req.body;

        const response = await client.chat.completions.create({
            model,
            messages: [
                { role: 'system', content: 'You are a helpful assistant.' },
                { role: 'user', content: prompt },
            ],
            stream: true,
            temperature: 0.7,
            max_tokens: 1000,
        });

        if (!response) {
            res.status(500).json({ error: 'No response from OpenAI' });
            return;
        }

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        for await (const chunk of response) {
            const delta = chunk.choices?.[0]?.delta?.content;
            if (delta) {
                res.write(delta);
            }
        }

        res.end();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Something went wrong' });
    }
});

app.listen(3000, () => {
    console.log('Server listening on port 3000');
});
