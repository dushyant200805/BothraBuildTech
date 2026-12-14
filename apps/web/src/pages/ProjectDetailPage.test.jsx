import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, it } from 'vitest';
import ProjectDetailPage from './ProjectDetailPage.jsx';

describe('ProjectDetailPage', () => {
  it('renders without crashing for a project slug', () => {
    render(
      <MemoryRouter initialEntries={['/projects/bothra-horizon-tower']}>
        <Routes>
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
  });
});
