import { NextResponse } from 'next/server';
import { ChatService } from '../../../services/ChatService';
import { RequestService } from '../../../services/RequestService';
import { HISTORY_TURNS, MAX_MESSAGE_CHARS } from '../../../lib/option';
import { sanitize } from '../../../lib/validation';

const badRequest = (error) => NextResponse.json({ error }, { status: 400 });

export const POST = RequestService.withRateLimit(RequestService.withJsonBody(async (body, request) => {
  const message = sanitize(body.message, true);
  if (!message) {
    return badRequest('Message is required');
  }
  if (message.length > MAX_MESSAGE_CHARS) {
    return badRequest(`Message exceeds ${MAX_MESSAGE_CHARS} characters`);
  }
  const history = (Array.isArray(body.history) ? body.history : [])
    .slice(-HISTORY_TURNS)
    .map((item) => ({ role: item?.role === 'assistant' ? 'assistant' : 'user', content: sanitize(item?.content, true).slice(0, MAX_MESSAGE_CHARS) }))
    .filter((item) => item.content);
  return NextResponse.json(await ChatService.generateReply(message, history, RequestService.clientIp(request)));
}), 20);
