import { AdminService } from '../../../services/AdminService';
import { RequestService } from '../../../services/RequestService';

export const POST = RequestService.withRateLimit(
  RequestService.withJsonBody((body, request) => AdminService.handle(body, request)),
  60
);
