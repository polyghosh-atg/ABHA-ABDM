import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
// Generic async callback receiver: ack 202 NOW, persist, work in background.
// ABDM never resends a lost consent notification - monitor CallbackLog per facility.
async function log(route: string, req: Request) {
  const body = await req.json().catch(() => ({}));
  const headerReqId = req.headers.get('X-Request-ID') ?? (body as any)?.requestId;
  if ((body as any)?.requestId && headerReqId && (body as any).requestId !== headerReqId)
    return NextResponse.json({ error: 'requestId header/body mismatch' }, { status: 400 });
  await prisma.callbackLog.create({
    data: { route, hipId: (body as any)?.hipId, requestId: (body as any)?.requestId, body: body as any },
  });
  // TODO: queue background job per route (discover/link/consent/data-push/payment)
  return NextResponse.json({ ack: true }, { status: 202 });
}
export const POST = (req: Request, ctx: { params: { slug: string[] } }) =>
  log(ctx.params.slug.join('/'), req);
