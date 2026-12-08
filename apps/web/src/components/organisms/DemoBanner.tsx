const SANDBOX_GUIDE =
  'https://docs.midtrans.com/docs/testing-payment-on-sandbox';

/** Always visible: nothing on this site charges real money. */
export function DemoBanner() {
  return (
    <div className="bg-ink px-4 py-2 text-center text-sm text-surface">
      <strong className="text-lime">Mode demo (sandbox).</strong>{' '}
      <span className="hidden sm:inline">
        Pembayaran memakai simulator Midtrans, bukan uang sungguhan.{' '}
      </span>
      <a
        href={SANDBOX_GUIDE}
        target="_blank"
        rel="noreferrer"
        className="font-bold underline underline-offset-2"
      >
        Cara bayar di sandbox
      </a>
    </div>
  );
}
