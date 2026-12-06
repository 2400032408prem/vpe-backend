export const connected = import.meta.env.MODE !== 'demo';

export interface Account {
  name: string;
  email: string;
  company: string;
  phone: string;
  location: string;
  role: 'user' | 'admin' | 'engineer';
}

export interface Ticket {
  id: string;
  token: string;
  title: string;
  category: string;
  description: string;
  location: string;
  userName: string;
  status: string;
  assignedEngineer: string | null;
  scheduledDate: string | null;
  report: { visitDate:string; inspectionFindings: string; workPerformed: string; completionStatus: string;
    toolsAndMaterials?:string; engineerRemarks?:string; downtimeHours?:number; labourHours?:number; serviceChargeInr?:number } | null;
  remarksHistory: {status: string; remark: string; timestamp: string; author: string}[];
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T = void>(path: string, method = 'GET', body?: object): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  if (method !== 'GET') {
    const csrf = await api<{headerName: string; token: string}>('/csrf');
    headers.set(csrf.headerName, csrf.token);
  }
  const encoded = body instanceof URLSearchParams || body instanceof FormData;
  if (body && !encoded) headers.set('Content-Type', 'application/json');
  const response = await fetch('/api' + path, {
    method, headers, credentials: 'same-origin',
    body: encoded ? body : JSON.stringify(body),
  });
  if (!response.ok) {
    const messages: Record<number, string> = {
      400: 'Check the values and field lengths.',
      401: path === '/login' ? 'Check your email and password.' : 'Your session has ended. Sign in again.',
      403: 'Access denied. Refresh the page and check your account.',
      409: path === '/accounts' ? 'This email already has an account.' : 'The ticket has changed. Refresh its status.',
    };
    const problem = await response.json().catch(() => null);
    throw new ApiError(response.status, problem?.detail || messages[response.status] || 'The backend is unavailable. Try again.');
  }
  if (response.status === 204) return undefined as T;
  if (!response.headers.get('content-type')?.includes('json')) throw new Error('The API is unavailable. Check the backend and proxy.');
  return response.json() as Promise<T>;
}

export function dashboard(role: Account['role']) {
  return '/' + (role === 'user' ? 'customer' : role) + '/dashboard';
}
