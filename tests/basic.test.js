const test = require('node:test');
const assert = require('node:assert/strict');
const { seedIfEmpty } = require('../src/seed');
const { validateGeneratedContent } = require('../src/content-validator');

test('ngân hàng mẫu có câu hỏi riêng cho đủ ba khối', () => {
  const state = { questions: [] };
  seedIfEmpty(state);
  for (const grade of [10, 11, 12]) {
    assert.equal(state.questions.filter(q => q.grade === grade).length, 10);
  }
});

test('bản nháp AI phải có câu hỏi với bốn phương án và đáp án hợp lệ', () => {
  const draft = validateGeneratedContent({
    title: 'Thử nghiệm',
    tasks: [{ question: '2 + 2 bằng bao nhiêu?', options: ['1', '2', '4', '5'], correctIndex: 2 }]
  });
  assert.equal(draft.tasks.length, 1);
  assert.equal(draft.tasks[0].correctIndex, 2);
});

test('loại bỏ nhiệm vụ AI không đúng cấu trúc', () => {
  const draft = validateGeneratedContent({
    title: 'Thử nghiệm',
    tasks: [
      { question: 'Câu lỗi', options: ['A', 'B'], correctIndex: 0 },
      { question: 'Câu đúng', options: ['A', 'B', 'C', 'D'], correctIndex: 3 }
    ]
  });
  assert.equal(draft.tasks.length, 1);
  assert.equal(draft.tasks[0].question, 'Câu đúng');
});
