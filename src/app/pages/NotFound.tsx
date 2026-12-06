import { TopBar } from '../../ui/TopBar';

export function NotFound() {
  return (
    <>
      <TopBar title="Not found" back={{ href: '/', label: 'home' }} />
      <main class="page">
        <p>There is no page at this address.</p>
      </main>
    </>
  );
}
