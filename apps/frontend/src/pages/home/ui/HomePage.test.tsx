import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('renders the project title and the master section', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Настольные ролевые игры в мире Таланар',
    );
    expect(screen.getByRole('heading', { level: 2, name: 'О мастере' })).toBeTruthy();
  });
});
