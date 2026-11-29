import { getProvider, providers } from './ai/providers.js';
import { homeworkService } from './homeworkService.js';
import { messageService } from './messageService.js';

const fmtDate = (d) => new Date(d).toISOString().slice(0, 10);

// Build context ONLY from data the signed-in user is authorized to see.
async function buildContext(user) {
  const [homework, messages] = await Promise.all([homeworkService.list(user), messageService.list(user)]);
  const hwLines = homework.slice(0, 25).map((h) => {
    const who = h.studentName ? ` [${h.studentName}]` : '';
    const state = h.status ? ` status=${h.status}` : ` completed_by=${h.completedCount}`;
    return `- ${h.subject}: ${h.title}${who} (Grade ${h.grade}) due ${fmtDate(h.dueDate)}${state}${h.description ? ` — ${h.description}` : ''}`;
  });
  const msgLines = messages.slice(0, 10).map((m) => `- ${fmtDate(m.createdAt)} "${m.subject}"${m.fromName ? ` from ${m.fromName}` : ''}: ${m.body}`);
  return [
    `Today's date: ${fmtDate(new Date())}`,
    `Signed-in user: ${user.name} (${user.role})`,
    `Homework:\n${hwLines.join('\n') || '(none)'}`,
    `Messages:\n${msgLines.join('\n') || '(none)'}`,
  ].join('\n\n');
}

const SAFETY =
  'Use ONLY the school data provided. If the answer is not in the data, say you do not have that information. ' +
  'Never invent homework, dates, grades, names or school policies. Keep answers short and friendly.';

export const aiService = {
  providers() {
    return Object.fromEntries(Object.entries(providers).map(([k, p]) => [k, { label: p.label, available: p.available() }]));
  },

  async chat(user, { provider, question, history }) {
    const ai = getProvider(provider);
    const context = await buildContext(user);
    const text = await ai.generate({
      system: `You are School AI inside Smart School Connect, helping a ${user.role}. ${SAFETY}\n\nSCHOOL DATA\n${context}`,
      messages: [...history, { role: 'user', content: question }],
    });
    return { text, provider };
  },

  async rewrite(user, { provider, draft, tone }) {
    const ai = getProvider(provider);
    const text = await ai.generate({
      system:
        `You help teacher ${user.name} polish messages to parents. Rewrite the draft to be ${tone}, clear and courteous. ` +
        'Keep every fact, date and request from the draft. Do not add new facts, links or promises. ' +
        'Return ONLY the rewritten message body with no preface or quotes.',
      messages: [{ role: 'user', content: draft }],
    });
    return { text, provider };
  },

  async summarizeHomework(user, { provider }) {
    const ai = getProvider(provider);
    const context = await buildContext(user);
    const text = await ai.generate({
      system: `Summarize the user's homework in 3-5 short bullet points, soonest due date first. ${SAFETY}\n\nSCHOOL DATA\n${context}`,
      messages: [{ role: 'user', content: 'Summarize my homework.' }],
    });
    return { text, provider };
  },
};
