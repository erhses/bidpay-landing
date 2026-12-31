import { storeFor } from '@/lib/store';

/**
 * bidpay.mn/get, the address in the QR code. It sends each phone to its own store, and anything else to the download
 * section, which has both links. The answer depends on the device, so it is temporary and never cached.
 * The section address is relative because behind nginx the server does not know its public address.
 */
export function GET(request: Request) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: storeFor(request.headers.get('user-agent') ?? '') ?? '/#tatah',
      'Cache-Control': 'no-store',
      Vary: 'User-Agent',
    },
  });
}
