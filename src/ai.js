const { validateGeneratedContent } = require('./content-validator');

async function generateContent(prompt, grade, gameType) {
  if (!process.env.AI_API_KEY) throw new Error('Chưa cấu hình AI_API_KEY trong biến môi trường.');
  const endpoint = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions';
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const system = `Bạn là trợ lí thiết kế trò chơi học tập Tin học THPT Việt Nam. Tạo nội dung tiếng Việt cho Tin học ${grade}, chỉ dựa trên chủ đề/yêu cầu được giáo viên cung cấp. Không tự nhận rằng nội dung đã đối chiếu SGK nếu không được cung cấp tài liệu. Nếu có dữ kiện không chắc chắn, ghi rõ trong trường reviewNotes để giáo viên kiểm tra. Chỉ trả JSON hợp lệ, không markdown.
Schema chung: {"title":string,"story":string,"instructions":string,"reviewNotes":string,"suspects":[{"name":string,"description":string,"alibi":string}],"clues":[{"title":string,"content":string,"reveals":string}],"rooms":[{"title":string,"theme":string,"unlockCode":string,"unlockCondition":string}],"tasks":[{"title":string,"content":string,"question":string,"options":[string,string,string,string],"correctIndex":0,"explanation":string,"clue":string}]}. Mỗi nhiệm vụ phải có đúng 4 phương án, correctIndex từ 0 đến 3, giải thích ngắn và chính xác. Tạo 5-10 nhiệm vụ phù hợp.
Nếu gameType=detective: tạo vụ án có động cơ, 3-5 nghi phạm, 4-8 manh mối, các câu hỏi giúp loại trừ nghi phạm; kết luận phải được hỗ trợ bởi chứng cứ, không dựa vào đoán mò.
Nếu gameType=escape-room: tạo 3-5 phòng nối tiếp, mỗi phòng có chủ đề Tin học, mật mã mở khóa và điều kiện mở cửa rõ ràng; mật mã phải suy ra được từ nhiệm vụ.
Nếu gameType=quiz: tập trung bộ câu hỏi trắc nghiệm theo chủ đề.
Loại game: ${gameType}.`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.AI_API_KEY}` },
    body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }], temperature: 0.35 })
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message || `AI API lỗi ${response.status}`);
  const raw = body.choices?.[0]?.message?.content || '';
  const clean = raw.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  let parsed;
  try { parsed = JSON.parse(clean); } catch { throw new Error('AI trả về JSON không đọc được. Hãy thử tạo lại với yêu cầu ngắn hơn.'); }
  return validateGeneratedContent(parsed);
}
module.exports = { generateContent };
