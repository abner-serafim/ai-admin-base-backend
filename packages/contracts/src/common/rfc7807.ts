export interface Rfc7807ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  invalidParams?: Array<{
    name: string;
    reason: string;
  }>;
  timestamp: string;
}
