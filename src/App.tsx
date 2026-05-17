import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout';
import { HomePage, ResultPage, MuseumPage, MuseumDetailPage, AboutPage, DataCenterPage } from './pages';

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="result" element={<ResultPage />} />
          <Route path="museum" element={<MuseumPage />} />
          <Route path="museum/:id" element={<MuseumDetailPage />} />
          <Route path="data-center" element={<DataCenterPage />} />
          <Route path="about" element={<AboutPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
