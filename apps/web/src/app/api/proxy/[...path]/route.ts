import { NextRequest, NextResponse } from 'next/server';

const BACKEND_INTERNAL_URL = process.env.BACKEND_INTERNAL_URL || 'http://localhost:3000/api/v1';

async function handler(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  const path = resolvedParams.path.join('/');
  const search = request.nextUrl.search;
  const targetUrl = `${BACKEND_INTERNAL_URL}/${path}${search}`;

  const headers = new Headers(request.headers);
  headers.delete('host');

  // Attach session token from cookie if present
  const sessionToken = request.cookies.get('session_token')?.value;
  if (sessionToken && !headers.has('authorization')) {
    headers.set('authorization', `Bearer ${sessionToken}`);
  }

  try {
    const body = request.method !== 'GET' && request.method !== 'HEAD' 
      ? await request.text() 
      : undefined;

    const response = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
    });

    const data = await response.text();
    return new NextResponse(data, {
      status: response.status,
      headers: {
        'content-type': response.headers.get('content-type') || 'application/json',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        statusCode: 502,
        error: 'Bad Gateway',
        message: 'Falha na comunicação com o backend interno',
        details: [{ field: 'proxy', issue: error.message }],
        path: `/api/proxy/${path}`,
        timestamp: new Date().toISOString(),
      },
      { status: 502 }
    );
  }
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
