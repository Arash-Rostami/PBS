import { NextResponse } from 'next/server';
import { ChatService } from '../../../services/ChatService';
import { RequestService } from '../../../services/RequestService';
import { MAX_MESSAGE_CHARS } from '../../../lib/option';

const badRequest = (error) => NextResponse.json({ error }, { status: 400 });

export const POST = RequestService.withJsonBody(async (body) => {
  const { message } = body;
  if (typeof message !== 'string' || !message.trim()) {
    return badRequest('Message is required');
  }
  if (message.length > MAX_MESSAGE_CHARS) {
    return badRequest(`Message exceeds ${MAX_MESSAGE_CHARS} characters`);
  }
  return NextResponse.json(await ChatService.generateReply(message));
});
