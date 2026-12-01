import { Dict } from '../i18n/lang.service';

export interface HolidayTexts {
  eyebrow: string;
  title: string;
  greeting: string;
  giftFor: string;
  gift: string;
  giftNote: string;
  later: string;
  close: string;
}

// La promoción es la misma que ya anuncia la portada (solo clientes nuevos): si cambia allí, cambia aquí.
export const HOLIDAY_TX: Dict<HolidayTexts> = {
  es: {
    eyebrow: 'Fiesta de Navidad',
    title: '¡Felices fiestas!',
    greeting: 'Desde Expenses te deseamos una feliz Navidad y un excelente año nuevo.',
    giftFor: 'Nuestro regalo para clientes nuevos',
    gift: '2 meses de gestión 100% gratis',
    giftNote: 'Tu primer edificio, completo y con la configuración incluida.',
    later: 'Seguir viendo la página',
    close: 'Cerrar'
  },
  pt: {
    eyebrow: 'Festa de Natal',
    title: 'Boas festas!',
    greeting: 'A Expenses deseja a você um feliz Natal e um excelente ano novo.',
    giftFor: 'Nosso presente para clientes novos',
    gift: '2 meses de gestão 100% grátis',
    giftNote: 'Seu primeiro condomínio, completo e com a configuração incluída.',
    later: 'Continuar na página',
    close: 'Fechar'
  },
  en: {
    eyebrow: 'Christmas party',
    title: 'Happy holidays!',
    greeting: 'From all of us at Expenses, Merry Christmas and a great new year.',
    giftFor: 'Our gift for new customers',
    gift: '2 months of management, 100% free',
    giftNote: 'Your first building, complete and with setup included.',
    later: 'Keep browsing',
    close: 'Close'
  }
};
