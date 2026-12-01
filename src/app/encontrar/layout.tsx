import type { Viewport } from 'next';

// Achado da fundadora (revisão de responsividade, 01/12/2026):
// "revisar também o theme-color e o comportamento da barra de status
// no Safari". Sem isso, a barra de status do iOS no Safari não segue
// a cor real da página — fica com o padrão do navegador, que pode
// destoar do off-white desta feature. Escopado só a /encontrar (layout
// próprio) pra não mudar o theme-color do resto do site sem pedido.
export const viewport: Viewport = {
  themeColor: '#121110',
  colorScheme: 'light',
};

export default function EncontrarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
