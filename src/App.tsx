import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { I18nProvider } from './lib/i18n';
import { ThemeProvider } from './lib/theme';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { HeroesPage } from './pages/HeroesPage';
import { HeroDetailPage } from './pages/HeroDetailPage';
import { GearPage } from './pages/GearPage';
import { ReleasesPage } from './pages/ReleasesPage';
import { ReleaseDetailPage } from './pages/ReleaseDetailPage';
import { ForecastPage } from './pages/ForecastPage';
import { TierListPage } from './pages/TierListPage';
import { GuidesPage } from './pages/GuidesPage';
import { GuideDetailPage } from './pages/GuideDetailPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { CodesPage } from './pages/CodesPage';
import { ToolsPage } from './pages/ToolsPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="heroes" element={<HeroesPage />} />
              <Route path="heroes/:slug" element={<HeroDetailPage />} />
              <Route path="heroes/warlock" element={<Navigate to="/heroes/sorcerer" replace />} />
              <Route path="gear" element={<GearPage />} />
              <Route path="equipment" element={<Navigate to="/gear" replace />} />
              <Route path="releases" element={<ReleasesPage />} />
              <Route path="releases/:slug" element={<ReleaseDetailPage />} />
              <Route path="forecast" element={<ForecastPage />} />
              <Route path="schedule" element={<Navigate to="/forecast" replace />} />
              <Route path="tier-list" element={<Navigate to="/tier-list/heroes" replace />} />
              <Route path="tier-list/heroes" element={<TierListPage mode="heroes" />} />
              <Route path="tier-list/gear" element={<TierListPage mode="gear" />} />
              <Route path="guides" element={<GuidesPage />} />
              <Route path="guides/glossary" element={<GlossaryPage />} />
              <Route path="guides/:slug" element={<GuideDetailPage />} />
              <Route path="codes" element={<CodesPage />} />
              <Route path="tools" element={<ToolsPage />} />
              <Route path="lab" element={<NotFoundPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </I18nProvider>
    </ThemeProvider>
  );
}
