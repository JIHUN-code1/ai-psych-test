// server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const OpenAI = require('openai');

dotenv.config();

const app = express();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.use(cors());
app.use(express.json());

// AI가 심리테스트 자동 생성
app.post('/generate-test', async (req, res) => {
  try {
    const { category } = req.body;

    const prompt = `
너는 한국어로 심리테스트를 만드는 전문 심리상담가이자 마케터야.
"${category}" 주제의 심리테스트를 하나 만들어라.

**결과는 반드시 아래 JSON 형식으로만 출력해. 다른 문장은 절대 쓰지 마.**

{
  "title": "테스트 제목 (짧고 후킹하게)",
  "description": "테스트에 대한 간단한 설명 (2~3문장)",
  "category": "카테고리 이름 (요청받은 카테고리와 유사하게)",
  "questions": [
    {
      "question": "질문 내용 (예: 친구와의 약속에 늦었을 때 당신의 반응은?)",
      "options": [
        "A. 보기 1",
        "B. 보기 2",
        "C. 보기 3",
        "D. 보기 4"
      ]
    }
  ],
  "results": [
    {
      "type": "A 유형 이름",
      "description": "해석 설명 (3~5문장)"
    }
  ]
}

요구사항:
- questions는 최소 5개, 최대 7개 정도로 만든다.
- 각 question의 options는 항상 4개(A,B,C,D)여야 한다.
- results는 최소 3개 이상 (A,B,C,D 기반 성향 분석).
- 모든 내용은 자연스러운 한국어로 작성한다.
- JSON 형식만 출력하고, 주석/설명/코드블럭은 절대 넣지 마라.
    `;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' }, // JSON 강제
      temperature: 0.9,
    });

    const raw = completion.choices[0].message.content;

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      // 혹시라도 JSON 파싱 실패하면 그냥 텍스트로 반환
      console.error('JSON parse error:', e);
      return res.json({ test: raw });
    }

    // 프론트에서 data.test 로 그대로 사용하도록 유지
    res.json({ test: parsed });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || 'Server Error' });
  }
});

app.listen(process.env.PORT, () => {
  console.log('AI Test Generator Server Running on port', process.env.PORT);
});
