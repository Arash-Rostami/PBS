import { ContactService } from '../../../services/ContactService';
import { RequestService } from '../../../services/RequestService';

export const GET = RequestService.withRateLimit(() => ContactService.takenSlots(), 30);
