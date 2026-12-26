import { render, screen } from '@testing-library/react';
import App from './App';

test('sans session, la page de chat renvoie à la connexion', () => {
  window.history.pushState({}, '', '/chat');
  render(<App />);
  expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();
});
