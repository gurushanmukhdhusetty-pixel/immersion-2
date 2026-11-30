import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center text-center">
      <div>
        <div className="h-display text-8xl text-rhythm">404</div>
        <p className="mt-2 text-ink-mute">This step isn&apos;t in the choreography.</p>
        <Link href="/" className="btn-primary mt-6">Back home</Link>
      </div>
    </div>
  );
}
