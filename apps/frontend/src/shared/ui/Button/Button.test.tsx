import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';

import { Button } from './Button';

describe('Button', () => {
  it('renders its label and handles clicks', () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Сохранить</Button>);

    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not fire clicks while disabled', () => {
    const onClick = jest.fn();
    render(
      <Button disabled onClick={onClick}>
        Сохранить
      </Button>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onClick).not.toHaveBeenCalled();
  });
});
