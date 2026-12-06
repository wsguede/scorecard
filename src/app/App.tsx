import { LocationProvider, Route, Router } from 'preact-iso';
import { useState } from 'preact/hooks';
import { CoreContext, createDefaultServices } from '../core/context';
import type { CoreServices } from '../core/context';
import { Footer } from './Footer';
import { GamePage } from './pages/GamePage';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';

export function App({ services }: { services?: CoreServices }) {
  const [core] = useState(() => services ?? createDefaultServices());
  return (
    <CoreContext.Provider value={core}>
      <LocationProvider>
        {/* Each page renders its own top bar and <main>, so a game theme can cover both. */}
        <Router>
          <Route path="/" component={Home} />
          <Route path="/:game" component={GamePage} />
          <Route default component={NotFound} />
        </Router>
        <Footer />
      </LocationProvider>
    </CoreContext.Provider>
  );
}
