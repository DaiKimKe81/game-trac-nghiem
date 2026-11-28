function validateGeneratedContent(content) {
  if (!content || typeof content !== 'object') throw new Error('AI không trả về dữ liệu JSON hợp lệ.');
  if (!String(content.title || '').trim()) throw new Error('Bản nháp AI thiếu tiêu đề.');
  if (!Array.isArray(content.tasks) || content.tasks.length === 0) throw new Error('Bản nháp AI chưa có nhiệm vụ/câu hỏi.');
  const validTasks = content.tasks.filter(t =>
    String(t.question || '').trim() && Array.isArray(t.options) && t.options.length === 4 &&
    t.options.every(x => String(x).trim()) && Number.isInteger(Number(t.correctIndex)) &&
    Number(t.correctIndex) >= 0 && Number(t.correctIndex) <= 3
  );
  if (!validTasks.length) throw new Error('Không có câu hỏi nào đạt cấu trúc 4 phương án và đáp án hợp lệ.');
  content.tasks = validTasks;
  return content;
}
module.exports = { validateGeneratedContent };
