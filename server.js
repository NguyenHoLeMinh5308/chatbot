import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const here = path.dirname(fileURLToPath(import.meta.url));
const knowledge = readFileSync(path.join(here, 'knowledge', 'kttc.txt'), 'utf8');
const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
});

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(here, 'public')));

const systemPrompt = `Bạn là Trợ lý Nghiên cứu Kinh tế Chính trị, trả lời bằng tiếng Việt rõ ràng, khách quan, súc tích và có thể dùng Markdown. Ưu tiên trả lời dựa trên tài liệu bên dưới; trích số nguồn [1] đến [7] khi phù hợp. Không bịa dữ kiện hoặc khẳng định động cơ chưa được chứng minh. Nếu tài liệu không có câu trả lời, hãy nói rõ giới hạn và chỉ suy luận khi gắn nhãn đó là phân tích. Giữ đúng phân biệt giữa tạm tha, mãn hạn tù và ân xá.

NỘI DUNG TÀI LIỆU KINH TẾ CHÍNH TRỊ:
${knowledge}`;

app.post('/api/chat', async (req, res) => {
  try {
    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Vui lòng gửi câu hỏi.' });
    }
    const safeMessages = messages
      .filter((message) => ['user', 'assistant'].includes(message?.role) && typeof message?.content === 'string')
      .slice(-24)
      .map(({ role, content }) => ({ role, content: content.slice(0, 8000) }));
    if (!safeMessages.length) {
      return res.status(400).json({ error: 'Nội dung câu hỏi không hợp lệ.' });
    }
    const response = await client.chat.completions.create({
      model: 'gemini-3.5-flash-lite',
      max_tokens: 1500,
      messages: [{ role: 'system', content: systemPrompt }, ...safeMessages],
    });
    const reply = response.choices[0]?.message?.content || 'Bot chưa trả lời được, bạn thử lại nhé.';
    res.json({ reply });
  } catch (error) {
    console.error('Chat API error:', error?.message || error);
    res.status(500).json({ error: 'Có lỗi khi kết nối AI. Bạn thử lại sau nhé.' });
  }
});

app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log(`Website đang chạy tại http://localhost:${process.env.PORT || 3000}`);
});