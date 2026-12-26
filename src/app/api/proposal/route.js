import { ContactService } from '../../../services/ContactService';
import { RequestService } from '../../../services/RequestService';

export const POST = RequestService.withRateLimit(
  RequestService.withJsonBody((body) => ContactService.submit(body))
);
