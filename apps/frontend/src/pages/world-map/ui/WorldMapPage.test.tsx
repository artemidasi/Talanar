import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';

import { WorldMapPage } from './WorldMapPage';

describe('WorldMapPage', () => {
  it('renders the map title and the map placeholder', () => {
    render(<WorldMapPage />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Карта мира');
    expect(screen.getByRole('img', { name: 'Заготовка карты мира Таланар' })).toBeTruthy();
  });
});
