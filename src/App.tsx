import { PublicPortfolio } from './components/PublicPortfolio.tsx';
import { PORTFOLIO_DATA } from './data/portfolioData.ts';
import { ThemeProvider } from './lib/theme.tsx';

export default function App() {
  return (
    <ThemeProvider>
      <PublicPortfolio data={PORTFOLIO_DATA} />
    </ThemeProvider>
  );
}
