// PR CI mobile (autorizado pela fundadora, 02/12/2026) — primeiro
// teste que o app mobile já teve, escolhido pra ser o mais simples
// possível (componente puro, sem navegação/Supabase/animação) e assim
// provar que jest-expo + React Native Testing Library funcionam de
// ponta a ponta antes de qualquer teste mais complexo ser escrito.
import { render, screen } from '@testing-library/react-native';

import { StatusPill } from './StatusPill';

describe('StatusPill', () => {
  it('renderiza o texto do label recebido', () => {
    render(<StatusPill label="Confirmado" tone="green" />);
    expect(screen.getByText('Confirmado')).toBeTruthy();
  });

  it('renderiza labels diferentes para tons diferentes, sem misturar estado entre instâncias', () => {
    render(
      <>
        <StatusPill label="Pendente" tone="amber" />
        <StatusPill label="Recusado" tone="red" />
      </>
    );
    expect(screen.getByText('Pendente')).toBeTruthy();
    expect(screen.getByText('Recusado')).toBeTruthy();
  });
});
