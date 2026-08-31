import { NextRequest, NextResponse } from 'next/server';

const BACKEND_INTERNAL_URL =
  process.env.INTERNAL_API_URL ||
  process.env.BACKEND_INTERNAL_URL ||
  'http://api:3000';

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

    const backendRes = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
    });

    const dataText = await backendRes.text();
    let jsonBody: any = null;
    try {
      jsonBody = JSON.parse(dataText);
    } catch {
      // not JSON
    }

    const response = new NextResponse(dataText, {
      status: backendRes.status,
      headers: {
        'content-type': backendRes.headers.get('content-type') || 'application/json',
      },
    });

    // Handle Authentication Cookies on Login / Logout
    if (path === 'auth/login' && backendRes.ok && jsonBody?.data?.accessToken) {
      response.cookies.set('session_token', jsonBody.data.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24, // 1 day
      });
    }

    if (path === 'auth/logout') {
      response.cookies.set('session_token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 0,
      });
    }

    return response;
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
