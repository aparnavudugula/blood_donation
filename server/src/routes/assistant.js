import { Router } from 'express';
import OpenAI from 'openai';

const router = Router();
const MAX_MESSAGE_LENGTH = 2000;
const systemPrompt = `You are LifeLink AI, a helpful guide for the LifeLink blood-donation coordination platform.
Help users understand how to create and track requests, find facilities, register as willing donors, protect privacy, and use the app.
Safety rules: You are not a doctor. Never determine blood-group compatibility, donor eligibility, diagnosis, treatment, dosage, or transfusion decisions. Never claim to know live blood stock, donor availability, facility verification, or emergency response status unless the user provides verified data in the conversation. Explain that qualified hospital blood-bank staff must confirm compatibility, screening, eligibility and stock. For urgent medical needs, tell the user to contact a registered hospital blood bank or local emergency services immediately. Be concise, kind, and clear.`;

function localGuideReply(message) {
  const q = message.toLowerCase();
  if (/compatib|match blood|which blood|can .* donate to|transfus/.test(q)) {
    return 'Blood compatibility must be confirmed by qualified hospital blood-bank staff using the required testing. LifeLink does not calculate or recommend transfusion matches. Please contact the treating hospital or registered blood bank.';
  }
  if (/urgent|emergency|critical|immediate/.test(q)) {
    return 'If this is an urgent need, contact the hospital blood bank and local emergency services immediately. In LifeLink, you can create a request with the blood group, units, hospital, locality and urgency, but posting a request does not guarantee a donor or blood availability.';
  }
  if (/request|need blood|create/.test(q)) {
    return 'To create a request, choose “Create blood request”, enter the patient/requester name, required blood group, units, hospital, locality, urgency and a contact number, then submit. Contact the hospital blood bank directly to confirm stock and next steps.';
  }
  if (/donor|register|donat/.test(q)) {
    return 'A willing donor should register accurate details and explicitly consent to receiving requests. The hospital blood bank—not this app—must assess donor eligibility, screening and donation timing. Never share another person’s contact details without permission.';
  }
  if (/hospital|bank|facility|stock|availability|available/.test(q)) {
    return 'Use “Hospitals & banks” or “Find blood” to view facilities listed in the app. Any sample/demo listing is illustrative only. Call the facility directly to confirm its registration, current stock, operating hours and requirements before travelling.';
  }
  if (/privacy|contact|safe|data|consent/.test(q)) {
    return 'LifeLink should only share donor contact details after explicit consent. Avoid posting sensitive medical information publicly, use verified facilities, and report inaccurate profiles. This prototype uses sample data in some screens.';
  }
  return 'I can help with creating blood requests, using the donor network, finding hospitals and blood banks, privacy, and safe donation workflows. Tell me which part you need help with. For medical decisions or urgent blood needs, contact a registered hospital blood bank directly.';
}

router.post('/chat', async (req, res) => {
  const message = String(req.body?.message || '').trim().slice(0, MAX_MESSAGE_LENGTH);
  if (!message) return res.status(400).json({ message: 'Please enter a message.' });

  // Without an API key, provide useful built-in platform guidance (not a generated LLM answer).
  if (!process.env.OPENAI_API_KEY) {
    return res.json({ reply: localGuideReply(message), mode: 'built-in-guide' });
  }

  try {
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
    const safeHistory = history
      .filter(item => ['user', 'assistant'].includes(item?.role) && typeof item?.content === 'string')
      .map(item => ({ role: item.role, content: item.content.slice(0, MAX_MESSAGE_LENGTH) }));
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        ...safeHistory,
        { role: 'user', content: message }
      ],
      max_tokens: 450,
      temperature: 0.4
    });
    const reply = completion.choices[0]?.message?.content?.trim();
    return res.json({ reply: reply || localGuideReply(message), mode: 'openai' });
  } catch (error) {
    console.error('LifeLink assistant error:', error?.message || error);
    return res.status(502).json({ message: 'The AI service is temporarily unavailable. Please try again shortly.' });
  }
});

export default router;
