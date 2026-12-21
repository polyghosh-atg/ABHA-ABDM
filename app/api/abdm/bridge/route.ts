import { NextResponse } from 'next/server';
import { getSessionToken, getBridgeServices, updateBridgeUrl } from '@/lib/abdm/gateway';
export async function GET() {
  try { return NextResponse.json(await getBridgeServices()); }
  catch (e: any) { return NextResponse.json({ error: e?.message }, { status: 500 }); }
}
export async function POST(req: Request) {
  try {
    const { bridgeUrl } = await req.json();
    return NextResponse.json(await updateBridgeUrl(bridgeUrl));
  } catch (e: any) { return NextResponse.json({ error: e?.message }, { status: 500 }); }
}
