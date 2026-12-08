/** Baza drukarni. Dane kontaktowe odczytane z oficjalnych stron firm (strona źródłowa w komentarzu nad wpisem). Plik generowany – nie edytuj ręcznie pojedynczych pól bez sprawdzenia u źródła. */
import type { Printer } from './printers-types';

export const PRINTERS_UPDATED = 'grudzień 2026';

export const PRINTERS: Printer[] = [
  // https://www.edytor-studio.pl/
  { name: 'Drukarnia Edytor Studio', city: 'Dzierżoniów', voivodeship: 'dolnośląskie', address: 'ul. Strefowa 15, 58-200 Dzierżoniów', phone: '+48 74 645 69 70', email: 'biuro@edytor-studio.pl', website: 'https://www.edytor-studio.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy, opakowania, etykiety, banery; drukarnia i wydawnictwo' },
  // https://druk-ar.pl/
  { name: 'DRUK-AR', city: 'Głogów', voivodeship: 'dolnośląskie', address: 'ul. Ułanów Polskich 2, 67-200 Głogów', phone: '+48 76 834 19 88', email: 'glogow@druk-ar.pl', website: 'https://druk-ar.pl', types: ['offset', 'large', 'books'], description: 'Druk offsetowy: książki, ulotki, katalogi, gazety, plakaty; druk solwentowy, kalendarze' },
  // https://www.artmusic.com.pl/
  { name: 'Art Music', city: 'Jelenia Góra', voivodeship: 'dolnośląskie', address: 'ul. Karola Miarki 58, 58-500 Jelenia Góra', phone: '+48 605 107 328', email: 'firma@artmusic.com.pl', website: 'https://www.artmusic.com.pl', types: ['digital', 'packaging'], description: 'Druk cyfrowy: ulotki, wizytówki, kalendarze, opakowania; tłoczenie płyt CD, DVD i winyli' },
  // https://polex.info/
  { name: 'Polex', city: 'Jelenia Góra', voivodeship: 'dolnośląskie', address: null, phone: '+48 75 610 63 66', email: null, website: 'https://polex.info', types: ['large', 'labels', 'online'], description: 'Druk wielkoformatowy: banery, tablice, naklejki, plakaty oraz wizytówki i ulotki' },
  // https://drukarnialegnica.pl/
  { name: 'DruknijTo.pl', city: 'Legnica', voivodeship: 'dolnośląskie', address: null, phone: '+48 535 564 641', email: 'biuro@drukarnialegnica.pl', website: 'https://drukarnialegnica.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, wydruki CAD, usługi reprograficzne, prace dyplomowe' },
  // https://ftprint.pl/
  { name: 'FTPrint', city: 'Legnica', voivodeship: 'dolnośląskie', address: 'ul. Głogowska 2, 59-220 Legnica', phone: '+48 76 300 00 84', email: 'kontakt@ftprint.pl', website: 'https://ftprint.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Wizytówki, ulotki, katalogi, opakowania, kalendarze, banery, roll-upy, folie, naklejki' },
  // https://dumaprint.pl/
  { name: 'Duma Print', city: 'Lubań', voivodeship: 'dolnośląskie', address: 'ul. Zgorzelecka 11, 59-800 Lubań', phone: '+48 506 073 223', email: 'biuro@dumaprint.pl', website: 'https://dumaprint.pl', types: ['offset', 'digital', 'large'], description: 'Druki, ulotki, plakaty, fototapety, usługi reklamowe i projektowe' },
  // https://www.drukarnia.mckk.pl/
  { name: 'Drukarnia MCKK', city: 'Lubin', voivodeship: 'dolnośląskie', address: 'ul. Budziszyńska 6A, 59-300 Lubin', phone: null, email: 'drukarnia@mckk.com.pl', website: 'https://www.drukarnia.mckk.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Wizytówki, ulotki, plakaty, katalogi, opakowania; druk offsetowy, cyfrowy, wielkoformatowy' },
  // https://nexart-reklama.pl/
  { name: 'Nexart Reklama', city: 'Lubin', voivodeship: 'dolnośląskie', address: null, phone: '+48 785 055 182', email: 'nexart.biuro@gmail.com', website: 'https://nexart-reklama.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy i wielkoformatowy, projektowanie graficzne, zaproszenia ślubne' },
  // https://lagraf.com.pl/
  { name: 'Lagraf', city: 'Miłoszyce', voivodeship: 'dolnośląskie', address: 'ul. Dziuplińska 2, 55-220 Miłoszyce', phone: '+48 728 739 000', email: 'kontakt@lagraf.com.pl', website: 'https://lagraf.com.pl', types: ['digital', 'labels'], description: 'Zadruk etykiet, druk cyfrowy, kalki termotransferowe TTR, wszywki i metki' },
  // https://drukarniawik.pl/
  { name: 'Drukarnia WiK', city: 'Oleśnica', voivodeship: 'dolnośląskie', address: 'Ligota Wielka 16 A, 56-400 Oleśnica', phone: '+48 71 398 86 00', email: null, website: 'https://drukarniawik.pl', types: ['books'], description: 'Druk i oprawa książek, ulotki, kubki reklamowe' },
  // https://lerodruk.pl/
  { name: 'Lerodruk', city: 'Oleśnica', voivodeship: 'dolnośląskie', address: 'ul. Wiejska 50, 56-400 Oleśnica', phone: '+48 71 398 37 14', email: 'kontakt@lerodruk.pl', website: 'https://lerodruk.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, plakaty, pieczątki' },
  // https://urdruk.pl/
  { name: 'Urdruk', city: 'Oleśnica', voivodeship: 'dolnośląskie', address: 'ul. Stolarska 5e, 56-400 Oleśnica', phone: '+48 71 798 91 99', email: 'online@urdruk.pl', website: 'https://urdruk.pl', types: ['offset', 'digital', 'labels'], description: 'Druk cyfrowy i offsetowy: katalogi, czasopisma, ulotki, teczki, etykiety na rolce' },
  // https://abdrukolawa.pl/
  { name: 'AB Drukarnia', city: 'Oława', voivodeship: 'dolnośląskie', address: 'ul. Kolejowa 1b, 55-200 Oława', phone: '+48 601 302 473', email: 'kontakt@abdrukolawa.pl', website: 'https://abdrukolawa.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy: plakaty, wizytówki, ulotki, foldery, koperty' },
  // https://www.magenta-reklama.pl/
  { name: 'Magenta Studio Reklamy', city: 'Oława', voivodeship: 'dolnośląskie', address: 'ul. Osadnicza 54, 55-200 Oława', phone: '+48 730 060 707', email: 'biuro@magenta-reklama.pl', website: 'https://www.magenta-reklama.pl', types: ['offset', 'large'], description: 'Banery, siatki mesh, druk wielkoformatowy i offsetowy, oklejanie pojazdów, szyldy' },
  // https://imagedrukarnia.pl/
  { name: 'Drukarnia Image', city: 'Pieszyce', voivodeship: 'dolnośląskie', address: 'Bratoszów 24, 58-250 Pieszyce', phone: '+48 74 836 90 38', email: 'biuro@imagedrukarnia.pl', website: 'https://imagedrukarnia.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Zakład poligraficzny: druki dla firm produkcyjnych, etykiety, opakowania' },
  // https://stolgraf.pl/
  { name: 'Stolgraf', city: 'Stanowice', voivodeship: 'dolnośląskie', address: 'ul. Świebodzka 41, 58-141 Stanowice', phone: '+48 502 313 397', email: null, website: 'https://stolgraf.pl', types: ['offset', 'digital', 'large', 'books', 'labels'], description: 'Druk offsetowy i cyfrowy, druki, introligatornia, artykuły papiernicze i biurowe' },
  // https://www.artibau.pl/
  { name: 'Artibau CDE', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Łubinowa 1/1, 52-210 Wrocław', phone: '+48 71 782 26 78', email: 'cde@artibaucde.pl', website: 'https://www.artibau.pl', types: ['digital', 'labels'], description: 'Cyfrowy druk etykiet samoprzylepnych na roli: foliowe, papierowe, peel-off' },
  // https://dobradrukarnia.com.pl/
  { name: 'Dobra Drukarnia', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Wejherowska 47, 54-239 Wrocław', phone: null, email: 'sklep@dobradrukarnia.com.pl', website: 'https://dobradrukarnia.com.pl', types: ['large', 'labels', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, naklejki, etykiety, banery, roll-upy' },
  // https://drukexpress.pl/
  { name: 'DrukExpress', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Kwidzyńska 6e, 51-416 Wrocław', phone: '+48 721 191 313', email: 'biuro@drukexpress.pl', website: 'https://drukexpress.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy HP Indigo online: naklejki, ulotki, wizytówki, katalogi, teczki' },
  // https://aqrat.pl/kontakt/
  { name: 'Drukarnia AQRAT', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Gorlicka 40, 51-314 Wrocław', phone: '+48 71 781 80 88', email: 'info@aqrat.pl', website: 'https://aqrat.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Opakowania z nadrukiem, druk offsetowy i cyfrowy: katalogi, etykiety, instrukcje' },
  // https://gutenberg-drukarnia.pl/
  { name: 'Drukarnia Gutenberg', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Miejska 14, 51-352 Wrocław', phone: '+48 730 885 333', email: 'biuro@gutenberg-drukarnia.pl', website: 'https://gutenberg-drukarnia.pl', types: ['digital', 'large', 'books', 'online'], description: 'Druk cyfrowy i wielkoformatowy, zaproszenia ślubne, sklep internetowy' },
  // https://kopland.pl/
  { name: 'Drukarnia Kopland', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Nożownicza 37, 50-147 Wrocław', phone: '+48 71 344 63 04', email: 'kopland@kopland.pl', website: 'https://kopland.pl', types: ['digital', 'large'], description: 'Druk cyfrowy małego i wielkiego formatu, banery, ksero' },
  // https://www.drukarniatz.pl/
  { name: 'Drukarnia TŻ', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Opolska 18-22, 52-012 Wrocław', phone: '+48 71 341 59 90', email: 'biuro@drukarniatz.pl', website: 'https://www.drukarniatz.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy, flekso i cyfrowy: opakowania kartonowe, etykiety, kalendarze, katalogi' },
  // https://dunindruk.pl/
  { name: 'Dunin Druk', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Skarbowców 67, 53-025 Wrocław', phone: '+48 698 500 020', email: 'kontakt@dunindruk.pl', website: 'https://dunindruk.pl', types: ['large'], description: 'Druk wielkoformatowy i UV, banery, tablice, szyldy, kasetony, oklejanie szyb i aut' },
  // https://easy-print.pl/
  { name: 'Easy Print', city: 'Wrocław', voivodeship: 'dolnośląskie', address: null, phone: '+48 782 157 971', email: 'biuro@easy-print.pl', website: 'https://easy-print.pl', types: ['offset', 'large'], description: 'Druk offsetowy i wielkoformatowy: ulotki, plakaty, katalogi, banery, kalendarze' },
  // https://euro-print.com.pl/
  { name: 'Euro-Print Label', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Międzyleska 4, Budynek D, 50-514 Wrocław', phone: '+48 605 590 979', email: 'info@euro-print.com.pl', website: 'https://euro-print.com.pl', types: ['labels'], description: 'Druk fleksograficzny etykiet samoprzylepnych na papierze i folii' },
  // https://flexolabels.pl/
  { name: 'Flexolabels', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Paprotna 8, 51-117 Wrocław', phone: '+48 71 757 49 50', email: 'biuro@flexolabels.pl', website: 'https://flexolabels.pl', types: ['digital', 'labels', 'online'], description: 'Etykiety samoprzylepne i naklejki: druk cyfrowy i fleksograficzny' },
  // https://www.madunicorns.pl/
  { name: 'Mad Unicorns', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Pilczycka 55b, 54-150 Wrocław', phone: '+48 780 169 604', email: 'kontakt@madunicorns.pl', website: 'https://www.madunicorns.pl', types: ['digital', 'large', 'online'], description: 'Drukarnia online: druk cyfrowy i wielkoformatowy, ulotki, wizytówki, plakaty, gadżety' },
  // https://maximedia.com.pl/
  { name: 'Maxi Media', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Władysława Jagiełły 3/56, 50-201 Wrocław', phone: '+48 71 772 69 69', email: 'biuro@maximedia.com.pl', website: 'https://maximedia.com.pl', types: ['large'], description: 'Druk wielkoformatowy solwentowy i UV: banery, reklamy zewnętrzne i wewnętrzne' },
  // https://prograf.wroc.pl/
  { name: 'Prograf', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Morelowskiego 14, 52-429 Wrocław', phone: '+48 71 758 59 79', email: 'drukarnia@prograf.wroc.pl', website: 'https://prograf.wroc.pl', types: ['offset', 'digital', 'large'], description: 'Drukarnia i reklama: druk offsetowy, cyfrowy i wielkoformatowy' },
  // https://projektdkj.pl/
  { name: 'Projekt DKJ', city: 'Wrocław', voivodeship: 'dolnośląskie', address: null, phone: null, email: 'info@projektdkj.pl', website: 'https://projektdkj.pl', types: ['offset', 'large'], description: 'Druk offsetowy i wielkoformatowy, projekty graficzne, oklejanie samochodów i witryn' },
  // https://www.reprotechnika.pl/
  { name: 'Reprotechnika Wrocław', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Marszałka Józefa Piłsudskiego 23, 50-044 Wrocław', phone: '+48 71 341 21 21', email: 'reprotechnika@reprotechnika.pl', website: 'https://www.reprotechnika.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, wielkoformatowy i offsetowy, ksero, skanowanie, laminowanie' },
  // https://ultima-druk.pl/
  { name: 'Ultima Druk', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Szpacza 18-20/1, 51-417 Wrocław', phone: '+48 798 809 526', email: 'info@ultima-druk.pl', website: 'https://ultima-druk.pl', types: ['offset', 'digital', 'books', 'packaging'], description: 'Druk offsetowy i cyfrowy: ulotki, wizytówki, foldery, teczki, książki, kalendarze' },
  // https://webadruk.pl/
  { name: 'Webadruk', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'al. Armii Krajowej 61, 50-541 Wrocław', phone: '+48 570 240 980', email: 'info@webadruk.pl', website: 'https://webadruk.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy i wielkoformatowy: banery reklamowe, druk UV i lateksowy' },
  // https://wrodruk.pl/
  { name: 'Wrodruk', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Zachodnia 20/1P, 53-644 Wrocław', phone: '+48 71 355 24 48', email: 'wrodruk@wrodruk.pl', website: 'https://wrodruk.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, wielkoformatowy i małoformatowy, ksero' },
  // https://pikgroup.pl/
  { name: 'Drukarnia Pikgroup', city: 'Świdnica', voivodeship: 'dolnośląskie', address: 'ul. Westerplatte 53H, 58-100 Świdnica', phone: '+48 74 857 40 17', email: 'pikgroup@pikgroup.pl', website: 'https://pikgroup.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy i cyfrowy, reklama wielkoformatowa, systemy wystawiennicze' },
  // https://atlanta-poligrafia.pl/
  { name: 'Atlanta Poligrafia', city: 'Brodnica', voivodeship: 'kujawsko-pomorskie', address: 'ul. Matejki 14c, 87-300 Brodnica', phone: '+48 56 697 04 27', email: 'atlanta.poligrafia@gmail.com', website: 'https://atlanta-poligrafia.pl', types: ['digital', 'large'], description: 'Druk laserowy i wielkoformatowy, wizytówki, ulotki, pieczątki, oprawy prac' },
  // https://abedik.pl/kontakt/
  { name: 'Drukarnia Abedik', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Glinki 84, 85-861 Bydgoszcz', phone: '+48 52 370 07 10', email: 'info@abedik.pl', website: 'https://abedik.pl', types: ['offset', 'books', 'packaging', 'labels'], description: 'Druk offsetowy: albumy, książki, katalogi, etykiety, opakowania, kalendarze' },
  // https://drukarniabydgoszcz.pl/
  { name: 'Drukarnia Bydgoszcz', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Gen. Józefa Dowbor-Muśnickiego 2/24, 85-793 Bydgoszcz', phone: '+48 668 883 434', email: 'info@drukarniabydgoszcz.pl', website: 'https://drukarniabydgoszcz.pl', types: ['digital', 'large'], description: 'Ulotki, wizytówki, plakaty, naklejki, katalogi, notesy i banery' },
  // https://franczak.com.pl/
  { name: 'Drukarnia Franczak', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Glinki 144, 85-861 Bydgoszcz', phone: '+48 52 365 37 40', email: 'druk@franczak.com.pl', website: 'https://franczak.com.pl', types: ['offset', 'digital', 'labels'], description: 'Druk fleksograficzny, cyfrowy i offsetowy etykiet, uszlachetnianie' },
  // https://megakop.pl/
  { name: 'Megakop Drukarnia', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. 3 Maja 6, 85-016 Bydgoszcz', phone: '+48 500 800 014', email: 'megakop@megakop.pl', website: 'https://megakop.pl', types: ['digital', 'large'], description: 'Druk cyfrowy: wizytówki, ulotki, plakaty, naklejki, nadruki na koszulkach i kubkach' },
  // https://www.polishdruk.pl/
  { name: 'PolishDruk', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Przemysłowa 34, 85-758 Bydgoszcz', phone: '+48 52 348 93 11', email: null, website: 'https://www.polishdruk.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels', 'online'], description: 'Kalendarze, karty do gry, książki, broszury, ulotki, teczki, pudełka; druk cyfrowy' },
  // https://www.polraster.pl/
  { name: 'Polraster', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Orawska 19, 85-353 Bydgoszcz', phone: '+48 604 493 377', email: 'biuro@polraster.pl', website: 'https://www.polraster.pl', types: ['books'], description: 'Druk książek, katalogów, ulotek, map, kalendarzy, teczek i notesów' },
  // https://unigraf-bydgoszcz.pl/
  { name: 'Unigraf', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Głębinowa 5, 85-001 Bydgoszcz', phone: '+48 605 488 594', email: 'info@unigraf.bydgoszcz.pl', website: 'https://unigraf-bydgoszcz.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Kalendarze, albumy, foldery, broszury, plakaty, segregatory; skład do druku' },
  // https://xb.com.pl/
  { name: 'XB', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Wczasowa 35, 85-155 Bydgoszcz', phone: '+48 697 008 149', email: 'xb@xb.com.pl', website: 'https://xb.com.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, nadruki na odzieży, grawerowanie laserowe, gadżety reklamowe' },
  // https://raster24.pl/
  { name: 'Raster24', city: 'Dąbrowa Chełmińska', voivodeship: 'kujawsko-pomorskie', address: 'ul. Chełmińska 24, 86-070 Dąbrowa Chełmińska', phone: '+48 507 180 407', email: 'biuro@raster24.pl', website: 'https://raster24.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels'], description: 'Ulotki, gazetki, katalogi, książki, naklejki, kalendarze, kartony i opakowania' },
  // https://lama-reklama.pl/
  { name: 'Lama', city: 'Grudziądz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Droga Pomorska 16, 86-300 Grudziądz', phone: null, email: 'lama@lama-reklama.pl', website: 'https://lama-reklama.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy i cyfrowy: wizytówki, ulotki, szyldy, naklejki, oklejanie pojazdów' },
  // https://armara.pl/
  { name: 'Armara', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Konwaliowa 7, 88-100 Inowrocław', phone: '+48 52 357 34 09', email: 'biuro@armara.pl', website: 'https://armara.pl', types: ['offset', 'digital', 'large'], description: 'Druk materiałów reklamowych, reklamy zewnętrzne, nadruki na odzieży' },
  // https://cmyk-teznia.pl/
  { name: 'CMYK-Tężnia', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: null, phone: null, email: 'tyronx1@int.pl', website: 'https://cmyk-teznia.pl', types: ['offset', 'digital', 'large'], description: 'Druk reklamowy i wielkoformatowy, gadżety reklamowe' },
  // https://www.pozkal.pl/kontakt.html
  { name: 'Drukarnia Pozkal', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Cegielna 10/12, 88-100 Inowrocław', phone: '+48 52 354 27 00', email: 'sekretariat@pozkal.pl', website: 'https://www.pozkal.pl', types: ['offset', 'digital', 'books'], description: 'Drukarnia dziełowa: druk offsetowy i cyfrowy książek, oprawa twarda i miękka' },
  // https://totem.com.pl/kontakt/
  { name: 'Drukarnia Totem', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Jacewska 89, 88-100 Inowrocław', phone: '+48 52 354 00 40', email: 'kontakt@totem.com.pl', website: 'https://totem.com.pl', types: ['digital', 'books'], description: 'Cyfrowa drukarnia książek: oprawa twarda, miękka, spiralowa i zintegrowana' },
  // https://plotino.pl/
  { name: 'Plotino', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Św. Ducha 112, 88-100 Inowrocław', phone: '+48 600 266 333', email: 'biuro@plotino.pl', website: 'https://plotino.pl', types: ['offset', 'digital', 'large'], description: 'Druk ulotek, wizytówek, plakatów, kalendarzy i banerów, szyldy, oklejanie pojazdów' },
  // https://argrafit.pl/
  { name: 'Plotino & Grafit', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Toruńska 181, 88-100 Inowrocław', phone: '+48 501 649 800', email: 'biuro@argrafit.pl', website: 'https://argrafit.pl', types: ['large'], description: 'Druk wielkoformatowy, kasetony, litery przestrzenne, pylony, oklejanie pojazdów' },
  // https://vitex-cgd.pl/
  { name: 'Vitex', city: 'Lisewo', voivodeship: 'kujawsko-pomorskie', address: 'Lisewo 52, 87-400 Golub-Dobrzyń', phone: null, email: 'kontakt@vitex-cgd.pl', website: 'https://vitex-cgd.pl', types: ['large'], description: 'Druk i reklama zewnętrzna, oklejanie pojazdów, znakowanie odzieży, gadżety' },
  // https://www.emix.net.pl/
  { name: 'Drukarnia EMIX', city: 'Odolion', voivodeship: 'kujawsko-pomorskie', address: 'ul. Piaskowa 10, 87-700 Odolion', phone: '+48 601 656 119', email: null, website: 'https://www.emix.net.pl', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy, sitodruk, tampondruk: ulotki, książki, etykiety, opakowania' },
  // https://www.pergamus.pl/
  { name: 'Pergamus', city: 'Osielsko', voivodeship: 'kujawsko-pomorskie', address: 'ul. Blacharska 13, 86-031 Osielsko', phone: '+48 606 282 131', email: 'biuro@pergamus.pl', website: 'https://www.pergamus.pl', types: ['offset', 'digital', 'books', 'packaging'], description: 'Druk cyfrowy i offsetowy, introligatornia: kalendarze, katalogi, książki, opakowania' },
  // https://www.pikselrypin.pl/
  { name: 'Piksel Pracownia Reklamy', city: 'Rypin', voivodeship: 'kujawsko-pomorskie', address: 'ul. Piłsudskiego 71B, 87-500 Rypin', phone: '+48 54 421 91 52', email: 'pracownia@pikselrypin.pl', website: 'https://www.pikselrypin.pl', types: ['large'], description: 'Druk wielkoformatowy, szyldy, kasetony, oklejanie samochodów, frezowanie CNC' },
  // https://www.drukarniadaniel.pl/
  { name: 'Drukarnia Daniel', city: 'Sępólno Krajeńskie', voivodeship: 'kujawsko-pomorskie', address: 'ul. Wiatrakowa, 89-400 Sępólno Krajeńskie', phone: '+48 52 388 38 56', email: 'daniel@drukarniadaniel.pl', website: 'https://www.drukarniadaniel.pl', types: ['digital', 'large'], description: 'Druk od jednej sztuki, wydruki wielkoformatowe: banery, folie, roll-upy' },
  // https://ed.torun.pl/
  { name: 'Drukarnia ED', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Świerkowa 2, 87-100 Toruń', phone: null, email: 'ed@mga.com.pl', website: 'https://ed.torun.pl', types: ['digital', 'large'], description: 'Druk reklamowy: ulotki, plakaty, katalogi, druk wielkoformatowy, projektowanie' },
  // https://www.firmakikus.pl/
  { name: 'Kikuś', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Prosta 22, 87-100 Toruń', phone: '+48 56 652 22 99', email: 'firmakikus@gmail.com', website: 'https://www.firmakikus.pl', types: ['digital', 'large'], description: 'Pieczątki, wizytówki, ulotki, naklejki, plakaty, banery i roll-upy' },
  // https://platformadruku.eu/
  { name: 'Platforma Druku', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Broniewskiego 6 lok. 79, 87-100 Toruń', phone: '+48 606 401 777', email: 'bok.torun@turon.eu', website: 'https://platformadruku.eu', types: ['offset', 'large', 'online'], description: 'Drukarnia internetowa: materiały reklamowe i druk wielkoformatowy' },
  // https://drukarniascanner.pl/
  { name: 'Scanner G&M', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Mazowiecka 70A, 87-100 Toruń', phone: '+48 504 256 852', email: 'scanner@torun.home.pl', website: 'https://drukarniascanner.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk cyfrowy i offsetowy: akcydensy, broszury, ulotki, etykiety, kartony z nadrukiem' },
  // https://xerbiol.com/
  { name: 'Xerbiol', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Grudziądzka 132, 87-100 Toruń', phone: '+48 56 655 58 96', email: 'xerbiol@wp.pl', website: 'https://xerbiol.com', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, ksero, plakaty, wizytówki, pieczątki, oklejanie aut' },
  // https://czarnyeskimos.pl/
  { name: 'Czarny Eskimos', city: 'Wieniec-Zalesie', voivodeship: 'kujawsko-pomorskie', address: 'ul. Zdrojowa 30, 87-880 Wieniec-Zalesie', phone: null, email: 'czarnyeskimos@gmail.com', website: 'https://czarnyeskimos.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, ulotki, katalogi, kalendarze, banery' },
  // https://wzgdruk.pl/
  { name: 'Wąbrzeskie Zakłady Graficzne', city: 'Wąbrzeźno', voivodeship: 'kujawsko-pomorskie', address: 'ul. Mickiewicza 15, 87-200 Wąbrzeźno', phone: null, email: 'wzg@wzg.com.pl', website: 'https://wzgdruk.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: książki, katalogi, materiały reklamowe' },
  // https://exdruk.com/
  { name: 'Exdruk', city: 'Włocławek', voivodeship: 'kujawsko-pomorskie', address: 'ul. Rysia 6, 87-800 Włocławek', phone: '+48 501 335 617', email: 'biuroexdruk@gmail.com', website: 'https://exdruk.com', types: ['digital', 'books'], description: 'Druk cyfrowy książek i albumów w niskich i średnich nakładach' },
  // https://polinal.eu/
  { name: 'Polinal', city: 'Żnin', voivodeship: 'kujawsko-pomorskie', address: 'ul. Orzeszkowej 9, 88-400 Żnin', phone: '+48 52 552 45 96', email: 'hello@polinal.eu', website: 'https://polinal.eu', types: ['labels'], description: 'Produkcja naklejek, etykiet samoprzylepnych, emblematów 3D i tabliczek z logo' },
  // https://drukarniabp.pl/
  { name: 'DrukarniaBP', city: 'Biała Podlaska', voivodeship: 'lubelskie', address: 'ul. Witoroska 47, 21-500 Biała Podlaska', phone: '+48 888 357 367', email: 'info@drukarniabp.pl', website: 'https://drukarniabp.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, ulotki, banery, plakaty, roll-upy, kasetony LED' },
  // https://margrafbp.pl/
  { name: 'Margraf', city: 'Biała Podlaska', voivodeship: 'lubelskie', address: 'ul. Prosta 7, 21-500 Biała Podlaska', phone: '+48 884 903 993', email: 'biuro@margrafbp.pl', website: 'https://margrafbp.pl', types: ['digital', 'large'], description: 'Poligrafia, druk wielkoformatowy, banery, nadruki, gadżety, oznakowanie firm' },
  // https://poligrafiawschod.pl/
  { name: 'Poligrafia Wschód', city: 'Chełm', voivodeship: 'lubelskie', address: 'ul. Karola Szymanowskiego 4, 22-100 Chełm', phone: '+48 530 340 350', email: 'info@poligrafiawschod.pl', website: 'https://poligrafiawschod.pl', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy i wielkoformatowy: banery, plakaty, rollupy, broszury, etykiety' },
  // https://dotmedia.pl/
  { name: 'dotMedia', city: 'Kraśnik', voivodeship: 'lubelskie', address: 'ul. Przemysłowa 21, 23-200 Kraśnik', phone: '+48 81 825 10 20', email: 'biuro@dotmedia.pl', website: 'https://dotmedia.pl', types: ['large'], description: 'Druk wielkoformatowy, materiały POS, naklejki reklamowe, montaż i logistyka' },
  // https://www.egoart.pl/
  { name: 'EGO ART', city: 'Krępiec', voivodeship: 'lubelskie', address: 'ul. Olimpijczyków 48, 21-007 Krępiec', phone: '+48 790 335 560', email: 'info@egoart.pl', website: 'https://www.egoart.pl', types: ['large', 'online'], description: 'Szyldy, litery 3D, kasetony LED, tablice i druk dla firm, wycena i zamówienia online' },
  // https://kartoniki.pl/
  { name: 'Kartoniki.pl', city: 'Lubartów', voivodeship: 'lubelskie', address: 'ul. Powstańców Warszawy 58, 21-100 Lubartów', phone: '+48 81 440 53 65', email: 'kontakt@kartoniki.pl', website: 'https://kartoniki.pl', types: ['packaging', 'online'], description: 'Kartony i opakowania z tektury falistej na wymiar, z zadrukiem, kalkulator online' },
  // https://www.dmk.com.pl/
  { name: 'DMK Studio', city: 'Lublin', voivodeship: 'lubelskie', address: 'ul. Świętochowskiego 38, 20-467 Lublin', phone: '+48 81 745 38 27', email: 'szybkiwydruk@dmk.com.pl', website: 'https://www.dmk.com.pl', types: ['digital', 'large'], description: 'Drukarnia cyfrowa: wizytówki, plakaty, ulotki, naklejki, banery, wydruki wielkoformatowe' },
  // https://drukarnia-baccarat.pl/kontakt/
  { name: 'Drukarnia Baccarat', city: 'Lublin', voivodeship: 'lubelskie', address: 'ul. Raszyńska 37-39, 20-780 Lublin', phone: '+48 81 527 49 59', email: 'biuro@drukarnia-baccarat.pl', website: 'https://drukarnia-baccarat.pl', types: ['offset', 'books'], description: 'Druk offsetowy: książki, czasopisma, katalogi, foldery, ulotki, plakaty' },
  // https://pixelpress.pl/
  { name: 'Drukarnia PIXELpress', city: 'Lublin', voivodeship: 'lubelskie', address: 'ul. Nadbystrzycka 20, 20-618 Lublin', phone: null, email: 'druk@pixelpress.pl', website: 'https://pixelpress.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy i wielkoformatowy, oprawa prac, wizytówki, ulotki, plakaty, naklejki' },
  // https://nexaprint.pl/
  { name: 'NexaPrint', city: 'Lublin', voivodeship: 'lubelskie', address: 'ul. Władysława Kunickiego 129, 20-459 Lublin', phone: '+48 573 229 618', email: 'kontakt@nexaprint.pl', website: 'https://nexaprint.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, odzież z nadrukiem, zamówienia online' },
  // https://oferpress.pl/
  { name: 'OferPress', city: 'Lublin', voivodeship: 'lubelskie', address: 'ul. Lotnicza 39A, 20-354 Lublin', phone: '+48 798 836 022', email: null, website: 'https://oferpress.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk cyfrowy i wielkoformatowy: plakaty, banery, ulotki, wizytówki, kalendarze' },
  // https://printika.pl/
  { name: 'Printika', city: 'Lublin', voivodeship: 'lubelskie', address: 'ul. Północna 5 lok. U016, 20-064 Lublin', phone: '+48 780 438 682', email: 'biuro@printika.pl', website: 'https://printika.pl', types: ['digital', 'books', 'labels'], description: 'Druk cyfrowy: książki, katalogi klejone i szyte, kalendarze, wizytówki, druk rolowy' },
  // https://drukarniawisla.pl/
  { name: 'Drukarnia Wisła', city: 'Puławy', voivodeship: 'lubelskie', address: 'ul. Dęblińska 6, 24-100 Puławy', phone: '+48 81 886 74 44', email: 'wisladruk@poczta.onet.pl', website: 'https://drukarniawisla.pl', types: ['offset', 'books', 'packaging'], description: 'Druk offsetowy: opakowania i publikacje, projektowanie, uszlachetnianie' },
  // https://zamdruk.pl/
  { name: 'Zamdruk', city: 'Zamość', voivodeship: 'lubelskie', address: 'Skokówka, ul. Ogrodnicza 34, 22-400 Zamość', phone: '+48 84 639 27 97', email: 'zamdruk@op.pl', website: 'https://zamdruk.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Drukarnia: druk offsetowy, cyfrowy i wielkoformatowy' },
  // https://drukirecept.pl/
  { name: 'Awi Druk', city: 'Łuków', voivodeship: 'lubelskie', address: 'ul. Międzyrzecka 60, 21-400 Łuków', phone: '+48 605 328 622', email: 'poczta@drukirecept.pl', website: 'https://drukirecept.pl', types: ['online'], description: 'Druk recept lekarskich numerowanych z kodem kreskowym, zamówienia przez internet' },
  // https://drukurs.pl/
  { name: 'Drukarnia Drukurs', city: 'Świdnik', voivodeship: 'lubelskie', address: 'ul. Warsztatowa 10, 21-040 Świdnik', phone: null, email: 'drukurs@gmail.com', website: 'https://drukurs.pl', types: ['large'], description: 'Dyplomy, ulotki, plakaty, wizytówki; drukarnia prowadzona przez Fundację CIS' },
  // https://sonar.pl/kontakt
  { name: 'Drukarnia Sonar', city: 'Gorzów Wielkopolski', voivodeship: 'lubuskie', address: 'ul. Kostrzyńska 89, 66-400 Gorzów Wielkopolski', phone: '+48 95 725 04 70', email: 'biuro@sonar.pl', website: 'https://sonar.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy, wielkoformatowy i UV, nadruki na koszulkach' },
  // https://rolpex.pl/
  { name: 'Rol-Pex', city: 'Nowa Sól', voivodeship: 'lubuskie', address: 'ul. Wilcza 13, 67-100 Nowa Sól', phone: '+48 68 458 15 77', email: 'drukarnia@rolpex.pl', website: 'https://rolpex.pl', types: ['offset', 'digital', 'large', 'packaging'], description: 'Druk offsetowy i cyfrowy, opakowania na zamówienie, hurtownia papiernicza' },
  // https://wydrukujemy.to/
  { name: 'Wydrukujemy.to', city: 'Sulechów', voivodeship: 'lubuskie', address: 'ul. Czereśniowa 4, 66-100 Sulechów', phone: '+48 68 451 13 67', email: 'sklep@wydrukujemy.to', website: 'https://wydrukujemy.to', types: ['offset', 'digital', 'large', 'books', 'labels', 'online'], description: 'Drukarnia internetowa: naklejki, wizytówki, ulotki, katalogi, kalendarze, roll-upy' },
  // https://druckort.pl/
  { name: 'Druckort', city: 'Słubice', voivodeship: 'lubuskie', address: 'ul. Wrocławska 5E, 69-100 Słubice', phone: '+48 95 758 62 46', email: 'biuro@signumexpress.pl', website: 'https://druckort.pl', types: ['large'], description: 'Druk wielkoformatowy, ulotki, wizytówki, banery, naklejki, tablice, znakowanie odzieży' },
  // https://druklanet.pl/
  { name: 'Druklanet', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Trasa Północna 2, 65-119 Zielona Góra', phone: '+48 535 545 788', email: 'bok@drukla.net', website: 'https://druklanet.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: wizytówki, ulotki, plakaty, etykiety, notesy' },
  // https://pikprint.pl/
  { name: 'PIK Print', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Lotników 5, 65-138 Zielona Góra', phone: '+48 797 244 988', email: 'druk@pikprint.pl', website: 'https://pikprint.pl', types: ['digital', 'large', 'books', 'packaging'], description: 'Druk cyfrowy: wizytówki, ulotki, książki, katalogi, pudełka, banery, roll-upy' },
  // https://digitalagencja.pl/
  { name: 'Digital Agencja', city: 'Świebodzin', voivodeship: 'lubuskie', address: 'ul. Konarskiego 8, 66-200 Świebodzin', phone: '+48 502 285 246', email: null, website: 'https://digitalagencja.pl', types: ['offset', 'digital', 'large'], description: 'Studio reklamy z drukarnią: ulotki, plakaty, banery, szyldy, wizytówki, odzież reklamowa' },
  // https://www.colourdesign.pl/
  { name: 'Colourdesign', city: 'Żary', voivodeship: 'lubuskie', address: null, phone: null, email: 'kontakt@colourdesign.pl', website: 'https://www.colourdesign.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, roll-upy, ścianki, systemy wystawiennicze, gadżety reklamowe' },
  // https://www.chroma.pl/pl/kontakt
  { name: 'Drukarnia Chroma', city: 'Żary', voivodeship: 'lubuskie', address: 'ul. Przemysłowa 5, 68-200 Żary', phone: '+48 68 477 21 00', email: 'online@chroma.pl', website: 'https://www.chroma.pl', types: ['offset', 'large', 'labels', 'online'], description: 'Drukarnia internetowa: ulotki, plakaty, katalogi, kalendarze, etykiety, banery' },
  // https://megraf.pl/
  { name: 'Megraf', city: 'Brwinów', voivodeship: 'mazowieckie', address: 'ul. Orzeszkowej 1, 05-840 Brwinów', phone: '+48 22 729 63 20', email: 'megraf@megraf.pl', website: 'https://megraf.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy (także LED UV), cyfrowy i wielkoformatowy; introligatornia' },
  // https://graw-graf.pl/
  { name: 'Graw-Graf', city: 'Ciechanów', voivodeship: 'mazowieckie', address: 'ul. Wiklinowa 1, 06-400 Ciechanów', phone: '+48 507 988 962', email: 'kontakt@graw-graf.pl', website: 'https://graw-graf.pl', types: ['offset', 'digital', 'large'], description: 'Banery, tablice PCV, naklejki, druk na folii, nadruki na odzieży, pieczątki' },
  // https://www.etykat.pl/
  { name: 'Etykat', city: 'Dąbrówka', voivodeship: 'mazowieckie', address: 'Trojany 42E, 05-252 Dąbrówka', phone: '+48 501 027 007', email: 'biuro@etykat.pl', website: 'https://www.etykat.pl', types: ['digital', 'labels'], description: 'Cyfrowy druk etykiet samoprzylepnych na arkuszach i rolkach, naklejki, wlepki' },
  // https://cyfrodrukarnia.pl/
  { name: 'Cyfrodrukarnia', city: 'Gołków', voivodeship: 'mazowieckie', address: 'ul. Zielona 20A, 05-502 Gołków', phone: '+48 793 993 003', email: null, website: 'https://cyfrodrukarnia.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, wycinanie grafik i liter, reklama na pojazdach' },
  // https://www.drukarniasieradzki.pl/
  { name: 'Drukarnia Sieradzki', city: 'Grodzisk Mazowiecki', voivodeship: 'mazowieckie', address: 'ul. gen. G. Orlicz-Dreszera 98, Kozerki, 05-825 Grodzisk Mazowiecki', phone: '+48 22 755 61 74', email: 'zamowienia@drukarniasieradzki.pl', website: 'https://www.drukarniasieradzki.pl', types: ['offset', 'digital', 'online'], description: 'Drukarnia offsetowa i cyfrowa ze sklepem online' },
  // https://wizytowki.tv/
  { name: 'Drukmix', city: 'Grodzisk Mazowiecki', voivodeship: 'mazowieckie', address: null, phone: '+48 602 662 262', email: 'biuro@drukmix.pl', website: 'https://wizytowki.tv', types: ['large'], description: 'Wizytówki, banery, roll-upy, ulotki, kalendarze, ksero A4–A0, projekty graficzne' },
  // https://www.mat-graf.pl/
  { name: 'Mat-Graf', city: 'Grodzisk Mazowiecki', voivodeship: 'mazowieckie', address: 'ul. Nadarzyńska 21, 05-825 Grodzisk Mazowiecki', phone: '+48 697 001 150', email: 'biuro@mat-graf.pl', website: 'https://www.mat-graf.pl', types: ['digital', 'large'], description: 'Wydruki wielkoformatowe, druk cyfrowy, poligrafia, systemy wystawiennicze' },
  // https://inferior.pl/
  { name: 'Inferior', city: 'Grójec', voivodeship: 'mazowieckie', address: 'Al. Niepodległości 7, 05-600 Grójec', phone: '+48 48 664 57 31', email: 'drukarnia@inferior.pl', website: 'https://inferior.pl', types: ['offset', 'large'], description: 'Drukarnia offsetowa, druk wielkoformatowy' },
  // https://mddruk.com.pl/
  { name: 'MDDRUK', city: 'Góra Kalwaria', voivodeship: 'mazowieckie', address: 'ul. Adama Asnyka 8, 05-530 Góra Kalwaria', phone: null, email: 'biuro@mddruk.com.pl', website: 'https://mddruk.com.pl', types: ['large', 'labels'], description: 'Pieczątki, druk UV, znakowanie odzieży, szyldy, banery, naklejki' },
  // https://econext.pl/
  { name: 'Econext', city: 'Jatne', voivodeship: 'mazowieckie', address: 'ul. Jana Wilanda 41, 05-430 Jatne', phone: '+48 600 938 038', email: 'biuro@econext.pl', website: 'https://econext.pl', types: ['digital', 'packaging', 'labels'], description: 'Naklejki, materiały reklamowe, opakowania i torby z nadrukiem dla firm' },
  // https://www.agpoligrafia.com.pl/
  { name: 'AG Poligrafia', city: 'Józefów', voivodeship: 'mazowieckie', address: 'ul. Matejki 28A, 05-420 Józefów', phone: '+48 22 789 26 09', email: 'fabrykadruku@agpoligrafia.com.pl', website: 'https://www.agpoligrafia.com.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, usługi poligraficzne od 1 sztuki' },
  // https://artdruk.com/
  { name: 'ArtDruk', city: 'Kobyłka', voivodeship: 'mazowieckie', address: 'ul. Napoleona 2, 05-230 Kobyłka', phone: '+48 22 786 08 30', email: 'sekretariat@artdruk.com', website: 'https://artdruk.com', types: ['offset', 'books', 'packaging'], description: 'Druk offsetowy, książki i opakowania' },
  // https://kingpromotion.pl/
  { name: 'King Promotion', city: 'Kąty Węgierskie', voivodeship: 'mazowieckie', address: 'ul. Strużańska 110C, 05-126 Kąty Węgierskie', phone: '+48 600 395 695', email: 'biuro@kingpromotion.pl', website: 'https://kingpromotion.pl', types: ['digital', 'large'], description: 'Druk małego i dużego formatu, banery, roll-upy, oklejanie pojazdów, gadżety' },
  // https://drukarniatecza.pl/
  { name: 'Drukarnia Tęcza', city: 'Legionowo', voivodeship: 'mazowieckie', address: null, phone: '+48 22 784 29 18', email: 'biuro@drukarniatecza.pl', website: 'https://drukarniatecza.pl', types: ['packaging', 'labels'], description: 'Papiery firmowe, wizytówki, etykiety samoprzylepne, ulotki, foldery, opakowania, standy' },
  // https://rajgraf.pl/
  { name: 'Rajgraf', city: 'Legionowo', voivodeship: 'mazowieckie', address: 'ul. Mazowiecka 50B, 05-120 Legionowo', phone: null, email: 'druk@rajgraf.pl', website: 'https://rajgraf.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy, usługi poligraficzne' },
  // https://www.tampon-druk.com.pl/
  { name: 'Tampon-Druk', city: 'Legionowo', voivodeship: 'mazowieckie', address: 'ul. Daliowa 44, 05-120 Legionowo', phone: '+48 22 784 91 10', email: 'biuro@tampon-druk.com.pl', website: 'https://www.tampon-druk.com.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Druk offsetowy, cyfrowy, wielkoformatowy, UV, tampodruk, sitodruk; książki, ulotki' },
  // https://drukarniaoffsetowa.com/
  { name: 'Drukarnia Hera', city: 'Marki', voivodeship: 'mazowieckie', address: 'ul. Słoneczna 2, 05-270 Marki', phone: '+48 22 811 22 23', email: 'biuro@drukarniaoffsetowa.com', website: 'https://drukarniaoffsetowa.com', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy, introligatornia: czasopisma, książki, katalogi, broszury, ulotki' },
  // https://wawaprint.pl/
  { name: 'Wawaprint', city: 'Marki', voivodeship: 'mazowieckie', address: 'ul. Mikołaja Konstantego Čiurlionisa 4, 05-270 Marki', phone: '+48 22 487 80 80', email: null, website: 'https://wawaprint.pl', types: ['online'], description: 'Drukarnia internetowa: katalogi, foldery, gazetki i karty menu od 10 sztuk' },
  // https://centrumdruku.net/
  { name: 'Centrum Druku', city: 'Mińsk Mazowiecki', voivodeship: 'mazowieckie', address: null, phone: null, email: 'biuro@centrumdruku.net', website: 'https://centrumdruku.net', types: ['offset', 'digital'], description: 'Druk cyfrowy i offsetowy materiałów reklamowych' },
  // https://drukarnia-minsk.pl/
  { name: 'Drukarnia A-REK', city: 'Mińsk Mazowiecki', voivodeship: 'mazowieckie', address: 'ul. J. Kochanowskiego 8b, 05-300 Mińsk Mazowiecki', phone: null, email: 'info@drukarnia-minsk.pl', website: 'https://drukarnia-minsk.pl', types: ['large'], description: 'Wizytówki, ulotki, banery, plakaty, szyldy, oklejanie samochodów, gadżety, pieczątki' },
  // https://drukrazdwa.pl/
  { name: 'Studio Druku Raz Dwa', city: 'Mińsk Mazowiecki', voivodeship: 'mazowieckie', address: 'ul. Topolowa 4, 05-300 Mińsk Mazowiecki', phone: '+48 666 069 919', email: null, website: 'https://drukrazdwa.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, banery, wydruki CAD, ksero i skanowanie' },
  // https://papertinta.pl/
  { name: 'Paper&Tinta', city: 'Nadma', voivodeship: 'mazowieckie', address: 'ul. Ceglana 34, 05-270 Nadma', phone: '+48 22 679 20 26', email: 'biuro@papertinta.pl', website: 'https://papertinta.pl', types: ['offset', 'books'], description: 'Druk offsetowy, przygotowanie plików do druku i prace introligatorskie' },
  // https://smartmararts.iwareprint.pl/
  { name: 'Mararts', city: 'Ostrołęka', voivodeship: 'mazowieckie', address: 'ul. Generała Stanisława Sochaczewskiego 6/6, 07-410 Ostrołęka', phone: '+48 532 061 151', email: 'biuro@mararts.pl', website: 'https://smartmararts.iwareprint.pl', types: ['digital', 'large', 'books', 'labels', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, druk cyfrowy i wielkoformatowy' },
  // https://pixelpracowniareklamy.pl/
  { name: 'Pixel Pracownia Reklamy', city: 'Ostrołęka', voivodeship: 'mazowieckie', address: 'ul. Słowackiego 34, 07-417 Ostrołęka', phone: '+48 570 531 637', email: null, website: 'https://pixelpracowniareklamy.pl', types: ['large'], description: 'Reklama wielkoformatowa: banery, wizytówki, litery 3D, kasetony, oklejanie samochodów' },
  // https://www.coliberspoligrafia.com/
  { name: 'Colibers', city: 'Ożarów Mazowiecki', voivodeship: 'mazowieckie', address: 'ul. Poznańska 258, 05-850 Ożarów Mazowiecki', phone: '+48 22 721 15 60', email: 'biuro@colibers.pl', website: 'https://www.coliberspoligrafia.com', types: ['large'], description: 'Ulotki, plakaty, wizytówki, pieczątki, banery i szyldy, ksero do A0' },
  // https://drukarniafortuny.pl/kontakt
  { name: 'Drukarnia Fortuny', city: 'Ożarów Mazowiecki', voivodeship: 'mazowieckie', address: 'ul. Robotnicza 12, 05-850 Ożarów Mazowiecki', phone: '+48 22 468 02 62', email: 'kontakt@drukarniafortuny.pl', website: 'https://drukarniafortuny.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia internetowa: kalendarze, naklejki, wizytówki, plakaty, reklama zewnętrzna' },
  // https://fokusdrukarnia.pl/
  { name: 'Drukarnia FOKUS', city: 'Piaseczno', voivodeship: 'mazowieckie', address: 'ul. Chyliczkowska 75A, 05-500 Piaseczno', phone: null, email: 'drukarniafokus@op.pl', website: 'https://fokusdrukarnia.pl', types: ['offset'], description: 'Wizytówki, koperty, bloczki samokopiujące, plakaty, kalendarze, ulotki' },
  // https://galia.net.pl/
  { name: 'Drukarnia Galia', city: 'Piaseczno', voivodeship: 'mazowieckie', address: 'ul. Zaleśna 1H, 05-500 Piaseczno', phone: '+48 501 073 502', email: 'biuro@galia.net.pl', website: 'https://galia.net.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, naświetlanie CTP, proofy, personalizacja' },
  // https://drukarnia-matrix.pl/
  { name: 'Drukarnia Matrix', city: 'Piaseczno', voivodeship: 'mazowieckie', address: 'ul. Czajewicza 19, 05-500 Piaseczno', phone: '+48 501 227 520', email: 'biuro@matrixdruk.pl', website: 'https://drukarnia-matrix.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy, oprawa, introligatornia, prepress' },
  // https://drukpiaseczno.pl/
  { name: 'Drukarnia Piaseczno', city: 'Piaseczno', voivodeship: 'mazowieckie', address: null, phone: '+48 668 166 467', email: 'biuro@drukpiaseczno.pl', website: 'https://drukpiaseczno.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, projektowanie graficzne' },
  // https://sowadruk.pl/
  { name: 'Drukarnia Sowa', city: 'Piaseczno', voivodeship: 'mazowieckie', address: 'ul. Raszyńska 13, 05-500 Piaseczno', phone: '+48 22 431 81 40', email: 'sekretariat@sowadruk.pl', website: 'https://sowadruk.pl', types: ['digital', 'books', 'online'], description: 'Cyfrowy druk książek, czasopism i instrukcji obsługi od 1 do 1000 egzemplarzy' },
  // https://www.graffprint.pl/
  { name: 'GraffPrint', city: 'Piaseczno', voivodeship: 'mazowieckie', address: 'ul. Puławska 34 budynek 6, 05-500 Piaseczno', phone: '+48 601 388 999', email: 'drukarnia@graffprint.pl', website: 'https://www.graffprint.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: katalogi, broszury, opakowania, POS-y, etykiety produktowe' },
  // https://www.amtex.pl/
  { name: 'Amtex', city: 'Pruszków', voivodeship: 'mazowieckie', address: 'ul. Staszica 1, 05-800 Pruszków', phone: '+48 22 798 21 16', email: null, website: 'https://www.amtex.pl', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy, offsetowy i cyfrowy, plakaty, roll-upy, oklejanie witryn i aut' },
  // https://tonprint.pl/
  { name: 'TON Print', city: 'Pruszków', voivodeship: 'mazowieckie', address: 'ul. Bagnista 25, 05-800 Pruszków', phone: '+48 788 882 888', email: 'biuro@tonprint.pl', website: 'https://tonprint.pl', types: ['offset', 'digital', 'books'], description: 'Druk cyfrowy i offsetowy: książki, albumy, katalogi, broszury, instrukcje' },
  // https://drukarniakosmos.pl/
  { name: 'Drukarnia Kosmos', city: 'Płock', voivodeship: 'mazowieckie', address: 'ul. A. Mickiewicza 1A, 09-402 Płock', phone: '+48 608 445 514', email: 'drukarnia@drukarniakosmos.pl', website: 'https://drukarniakosmos.pl', types: ['offset', 'digital', 'large'], description: 'Poligrafia, reklama, gadżety, kalendarze' },
  // https://impresjagraf.pl/
  { name: 'ImpresjaGraf', city: 'Płock', voivodeship: 'mazowieckie', address: 'ul. Jana Kochanowskiego 4, 09-402 Płock', phone: '+48 603 209 356', email: 'grafik@impresjagraf.pl', website: 'https://impresjagraf.pl', types: ['offset', 'digital', 'large'], description: 'Druk banerów, naklejek i fototapet, poligrafia, oklejanie aut i witryn' },
  // https://www.nowar-graf.pl/
  { name: 'Drukarnia Nowar-Graf', city: 'Radom', voivodeship: 'mazowieckie', address: 'ul. Gajowa 25, 26-600 Radom', phone: '+48 505 022 925', email: null, website: 'https://www.nowar-graf.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i solwentowy, reklama zewnętrzna' },
  // https://zeva.pl/
  { name: 'ZEVA', city: 'Radom', voivodeship: 'mazowieckie', address: 'ul. 25 Czerwca 65, 26-600 Radom', phone: '+48 690 880 011', email: 'biuro@zeva.pl', website: 'https://zeva.pl', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy, cyfrowy i offsetowy, banery, szyldy, litery 3D, oklejanie aut' },
  // https://www.avatar.pl/
  { name: 'Drukarnia Avatar', city: 'Raszyn', voivodeship: 'mazowieckie', address: 'ul. Olszowa 2a, 05-090 Raszyn', phone: '+48 604 772 078', email: 'avatar@avatar.pl', website: 'https://www.avatar.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy i wielkoformatowy: banery, roll-upy, plakaty, naklejki, etykiety' },
  // https://colorador.pl/
  { name: 'Colorador', city: 'Sochaczew', voivodeship: 'mazowieckie', address: 'ul. Okrzei 17, 96-500 Sochaczew', phone: null, email: 'biuro@colorador.pl', website: 'https://colorador.pl', types: ['digital', 'large'], description: 'Wizytówki, ulotki, kalendarze, katalogi, banery, litery przestrzenne' },
  // https://asprint.pl/
  { name: 'Drukarnia Asprint', city: 'Sochaczew', voivodeship: 'mazowieckie', address: 'Chrzczany 36, 96-500 Sochaczew', phone: '+48 46 861 94 45', email: 'kontakt@asprint.pl', website: 'https://asprint.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy od 1 szt., introligatornia, studio DTP' },
  // https://printandbrand.pl/
  { name: 'Print&Brand', city: 'Sochaczew', voivodeship: 'mazowieckie', address: 'ul. Dolna 7, 96-500 Sochaczew', phone: '+48 732 795 906', email: 'biuro@printandbrand.pl', website: 'https://printandbrand.pl', types: ['large'], description: 'Druk materiałów reklamowych, szybkie wydruki, oklejanie witryn, projekty graficzne' },
  // https://copio.pl/
  { name: 'Copio', city: 'Sulejówek', voivodeship: 'mazowieckie', address: 'ul. Długa 19, 05-071 Sulejówek', phone: '+48 22 760 04 05', email: null, website: 'https://copio.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy, kalkomania, naklejki i etykiety, obróbka laserem, pieczątki' },
  // https://www.eurograph.pl/
  { name: 'Drukarnia Eurograph', city: 'Sulejówek', voivodeship: 'mazowieckie', address: 'ul. Trakt Brzeski 2A, 05-070 Sulejówek', phone: '+48 504 128 424', email: 'biuro@eurograph.pl', website: 'https://www.eurograph.pl', types: ['offset', 'packaging'], description: 'Drukarnia offsetowa: produkty poligraficzne i pudełka' },
  // https://studio-matprint.pl/
  { name: 'Matprint', city: 'Sulejówek', voivodeship: 'mazowieckie', address: null, phone: '+48 507 114 174', email: 'studio.matprint@gmail.com', website: 'https://studio-matprint.pl', types: ['large'], description: 'Projekty graficzne, ulotki, banery, nadruki reklamowe, punkt ksero' },
  // https://graftek.pl/
  { name: 'Graftek', city: 'Słupno', voivodeship: 'mazowieckie', address: 'ul. Żwirowa 2, 09-472 Słupno', phone: null, email: 'biuro@graftek.pl', website: 'https://graftek.pl', types: ['large'], description: 'Druk wielkoformatowy, kasetony LED, frezowanie CNC, identyfikacja wizualna' },
  // https://adboss.pl/
  { name: 'ADBOSS', city: 'Warka', voivodeship: 'mazowieckie', address: 'ul. Franciszkańska 4, 05-660 Warka', phone: '+48 665 963 913', email: 'druk@drukarniawarka.pl', website: 'https://adboss.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy i wielkoformatowy, usługi poligraficzne, produkcja i montaż reklam' },
  // https://a-xer.eu/
  { name: 'A-xer', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Wałbrzyska 48, 02-739 Warszawa', phone: '+48 22 853 38 92', email: 'a-xer@post.pl', website: 'https://a-xer.eu', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, ksero, skanowanie, oprawa prac dyplomowych' },
  // https://aplaprint.pl/
  { name: 'Aplaprint', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Anielewicza 37, 01-057 Warszawa', phone: '+48 22 838 45 39', email: 'biuro@aplaprint.pl', website: 'https://aplaprint.pl', types: ['digital'], description: 'Druk cyfrowy: katalogi, foldery, ulotki, wizytówki, materiały firmowe' },
  // https://bingraf.pl/
  { name: 'Bingraf', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Loteryjki 50A, 01-937 Warszawa', phone: '+48 603 672 947', email: 'biuro@bingraf.pl', website: 'https://bingraf.pl', types: ['offset'], description: 'Druk offsetowy: plakaty, personalizacja, uszlachetnianie, introligatornia' },
  // https://cathrin.pl/
  { name: 'Cathrin', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Targowa 85, 03-408 Warszawa', phone: '+48 22 499 13 99', email: 'kontakt@cathrin.pl', website: 'https://cathrin.pl', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy, offsetowy i UV: ulotki, plakaty, naklejki, kalendarze, gadżety reklamowe' },
  // https://www.druk24h.pl
  { name: 'Centrum Druku 24h', city: 'Warszawa', voivodeship: 'mazowieckie', address: null, phone: null, email: 'zapytanie@druk24h.pl', website: 'https://www.druk24h.pl', types: ['digital', 'large'], description: 'Punkty druku czynne całą dobę: wizytówki, naklejki, wydruki wielkoformatowe, kalendarze' },
  // https://dreamprint.pl/kontakt/
  { name: 'DreamPrint', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. 11 Listopada 22 lok. 7, 03-436 Warszawa', phone: '+48 22 619 07 91', email: 'biuro@dreamprint.pl', website: 'https://dreamprint.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy; introligatornia i uszlachetnienia' },
  // https://drukbemowo.pl/
  { name: 'Druk Bemowo', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Bolkowska 2B, 01-355 Warszawa', phone: '+48 22 436 04 84', email: 'kontakt@drukbemowo.pl', website: 'https://drukbemowo.pl', types: ['offset', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, plakaty, kalendarze, banery, roll-upy' },
  // https://aston-druk.pl/
  { name: 'Drukarnia Aston', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Górczewska 228, 01-460 Warszawa', phone: null, email: 'biuro@aston-druk.pl', website: 'https://aston-druk.pl', types: ['offset', 'digital', 'large'], description: 'Wizytówki, ulotki, plakaty, naklejki, katalogi, kalendarze, gadżety reklamowe' },
  // https://www.comers-drukarnia.pl/
  { name: 'Drukarnia Comers', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'al. Prymasa Tysiąclecia 66, 01-424 Warszawa', phone: '+48 504 100 888', email: 'info@comers-drukarnia.pl', website: 'https://www.comers-drukarnia.pl', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy, offsetowy, wielkoformatowy i UV: wizytówki, ulotki, plakaty, torby papierowe' },
  // https://drukarnia-24.pl/
  { name: 'Drukarnia M9', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Sosnkowskiego 33, 02-495 Warszawa', phone: '+48 602 425 265', email: 'kontakt@drukarnia-24.pl', website: 'https://drukarnia-24.pl', types: ['offset', 'digital', 'large'], description: 'Drukarnia i studio graficzne: druk offsetowy, cyfrowy i wielkoformatowy, ksero, skład' },
  // https://drukarniaoffsetowawarszawa.pl/
  { name: 'Drukarnia Offsetowa Warszawa', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Podkowy 99c, 04-937 Warszawa', phone: '+48 22 400 00 22', email: null, website: 'https://drukarniaoffsetowawarszawa.pl', types: ['offset', 'books'], description: 'Arkuszowy druk offsetowy małych i średnich nakładów książek, albumów i czasopism' },
  // https://drukarnia1.pl/
  { name: 'Drukarnia Paper Plane', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Olszynki Grochowskiej 18, 04-281 Warszawa', phone: '+48 607 770 944', email: 'biuro@paperplane.pl', website: 'https://drukarnia1.pl', types: ['offset', 'digital'], description: 'Druk cyfrowy i offsetowy: wizytówki, plakaty, ulotki, foldery, katalogi, teczki, notatniki' },
  // https://drukarniaperfekt.pl/kontakt/
  { name: 'Drukarnia Perfekt', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Połczyńska 99, 01-303 Warszawa', phone: '+48 22 665 86 94', email: 'drukarnia@drukarniaperfekt.pl', website: 'https://drukarniaperfekt.pl', types: ['offset', 'books'], description: 'Druk arkuszowy w dużych nakładach: książki, katalogi, foldery, ulotki, plakaty' },
  // https://polimax.pl/
  { name: 'Drukarnia Polimax', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Nowoursynowska 161 L, 02-787 Warszawa', phone: '+48 22 299 21 21', email: 'kontakt@polimax.pl', website: 'https://polimax.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Wydruki cyfrowe i offsetowe, ksero, wizytówki, plakaty, ulotki, naklejki' },
  // https://vespa.pl/
  { name: 'Drukarnia Vespa', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Mazowiecka 77A, 05-077 Warszawa', phone: '+48 22 773 21 91', email: 'biuro@vespa.pl', website: 'https://vespa.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk offsetowy do formatu B2 i cyfrowy, sztancowanie, foliowanie, złocenie, oprawa' },
  // https://wakans.com/
  { name: 'Drukarnia Wakans', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Lisowska 49, 01-820 Warszawa', phone: '+48 22 864 08 40', email: 'wakans@post.pl', website: 'https://wakans.com', types: ['digital', 'labels'], description: 'Sitodruk i druk cyfrowy: etykiety samoprzylepne, torby reklamowe, materiały POS' },
  // https://drukarniawawer.pl/
  { name: 'Drukarnia Wawer', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Poezji 19, 04-994 Warszawa', phone: '+48 502 223 534', email: 'wyceny@drukarniawawer.pl', website: 'https://drukarniawawer.pl', types: ['offset', 'digital', 'packaging'], description: 'Druk cyfrowy, offsetowy i UV: katalogi, kalendarze, plakaty, pudełka i opakowania' },
  // https://drukujzsensem.pl/
  { name: 'Drukuj z Sensem', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Wróbla 20b, 02-736 Warszawa', phone: '+48 530 779 937', email: 'kontakt@drukujzsensem.pl', website: 'https://drukujzsensem.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy od 1 szt.: wizytówki, ulotki, katalogi, plakaty, roll-upy, naklejki' },
  // https://www.ekspresowa-drukarnia.pl/
  { name: 'Ekspresowa Drukarnia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Lwowska 12, 00-658 Warszawa', phone: '+48 22 666 15 14', email: 'drukarnia@ekspresowa-drukarnia.pl', website: 'https://www.ekspresowa-drukarnia.pl', types: ['offset', 'digital', 'large', 'books', 'labels'], description: 'Druk cyfrowy i wielkoformatowy: prace dyplomowe, książki, katalogi, etykiety, banery' },
  // https://europrintmedia.com.pl/
  { name: 'EuroPrintMedia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Felińskiego 24, 01-569 Warszawa', phone: '+48 22 732 24 78', email: 'euro@europrintmedia.com.pl', website: 'https://europrintmedia.com.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Poligrafia, pudełka, etykiety, nadruk na płyty CD/DVD, tłoczenie płyt' },
  // https://drukarniaflow.eu/
  { name: 'FLOW Drukarnia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Mokotowska 52A/10, 00-543 Warszawa', phone: '+48 664 903 495', email: 'sklep@drukarniaflow.eu', website: 'https://drukarniaflow.eu', types: ['digital', 'large', 'books', 'labels', 'online'], description: 'Drukarnia cyfrowa online: wizytówki, ulotki, etykiety, plakaty, katalogi, banery' },
  // https://fabryka-kopii.online/
  { name: 'Fabryka Kopii', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Roentgena 16/U1, 02-781 Warszawa', phone: null, email: 'drukarnia@fabryka-kopii.online', website: 'https://fabryka-kopii.online', types: ['digital', 'large', 'books', 'online'], description: 'Internetowa drukarnia cyfrowa: druk kolorowy i czarno-biały, skrypty, wielki format' },
  // https://gmdruk.com/
  { name: 'GM Druk', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Zasobna 32, 04-862 Warszawa', phone: '+48 22 615 76 89', email: 'gm@gmdruk.com', website: 'https://gmdruk.com', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy, pieczątki, grawerowanie laserowe' },
  // https://www.grasp24.pl/
  { name: 'Grasp24', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Łączyny 4, 02-820 Warszawa', phone: '+48 501 705 756', email: 'drukarnia@grasp24.pl', website: 'https://www.grasp24.pl', types: ['large', 'online'], description: 'Drukarnia online: ulotki, broszury, wizytówki, plakaty, teczki ofertowe' },
  // https://ibbideco.pl/
  { name: 'Ibbideco', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Wyszogrodzka 5/91, 03-337 Warszawa', phone: '+48 535 020 222', email: 'kontakt@ibbideco.pl', website: 'https://ibbideco.pl', types: ['offset', 'digital', 'large', 'packaging', 'online'], description: 'Druk cyfrowy i wielkoformatowy: plakaty, naklejki, ulotki, katalogi, opakowania' },
  // https://www.jkbprint.pl/
  { name: 'JKB Print', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Szumna 5a, 04-514 Warszawa', phone: '+48 22 613 15 86', email: 'biuro@jkbprint.pl', website: 'https://www.jkbprint.pl', types: ['offset', 'digital', 'large', 'books', 'online'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: bilety, kalendarze, banery, zamówienia online' },
  // https://lotos-poligrafia.com/
  { name: 'Lotos Poligrafia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Wał Miedzeszyński 98, 04-987 Warszawa', phone: '+48 22 872 22 66', email: 'info@lotos-poligrafia.pl', website: 'https://lotos-poligrafia.com', types: ['offset', 'books'], description: 'Druk offsetowy: książki, czasopisma, katalogi, broszury, foldery, kalendarze' },
  // https://magiccopy.pl/
  { name: 'Magic Copy', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Przy Agorze 13, 01-960 Warszawa', phone: '+48 22 403 98 89', email: 'biuro@magiccopy.pl', website: 'https://magiccopy.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i offsetowy, wydruki CAD, banery, ulotki, wizytówki, ksero, pieczątki' },
  // https://mokodruk.waw.pl/
  { name: 'Mokodruk', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Odyńca 71/69, 02-644 Warszawa', phone: '+48 507 133 366', email: 'mokodruk@gmail.com', website: 'https://mokodruk.waw.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy' },
  // https://www.multiprint.pl/
  { name: 'MultiPrint', city: 'Warszawa', voivodeship: 'mazowieckie', address: null, phone: '+48 22 464 87 63', email: 'drukarnia@multiprint.pl', website: 'https://www.multiprint.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i offsetowy, ksero, skanowanie, oprawa prac dyplomowych' },
  // https://pm-art-druk.pl/
  { name: 'PM-Art', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Dwernickiego 9, 05-075 Warszawa', phone: '+48 602 268 587', email: 'pm-art@pm-art-druk.pl', website: 'https://pm-art-druk.pl', types: ['large'], description: 'Druk na papierze, PCV i płótnie, plakaty, szyldy, nadruki DTF na odzieży i torbach' },
  // https://packmedia.pl/
  { name: 'Packmedia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Klukowska 44, 03-892 Warszawa', phone: '+48 507 152 065', email: 'packmedia@packmedia.pl', website: 'https://packmedia.pl', types: ['digital', 'labels'], description: 'Druk etykiet samoprzylepnych na roli, etykiety cyfrowe, naklejki reklamowe' },
  // https://panton.pl/
  { name: 'Panton', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Żeromskiego 4B, 01-861 Warszawa', phone: '+48 22 864 18 00', email: 'biuro@panton.pl', website: 'https://panton.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy: plakaty, fototapety, naklejki, banery, katalogi' },
  // https://strefaxero.pl/
  { name: 'Strefa Xero', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Grójecka 76, 02-359 Warszawa', phone: '+48 533 331 590', email: null, website: 'https://strefaxero.pl', types: ['offset', 'digital', 'large', 'books', 'online'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, ulotki, plakaty, katalogi, banery, roll-upy' },
  // https://tmdruk.pl/
  { name: 'TM Druk', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Lucerny 113, 04-687 Warszawa', phone: '+48 506 286 708', email: 'biuro@tmdruk.com.pl', website: 'https://tmdruk.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: wizytówki, ulotki, druk białym kolorem' },
  // https://drukarniawarszawa.com.pl/
  { name: 'Tania Drukarnia Warszawa', city: 'Warszawa', voivodeship: 'mazowieckie', address: null, phone: '+48 22 203 49 58', email: null, website: 'https://drukarniawarszawa.com.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: ulotki, plakaty, wizytówki, katalogi, książki' },
  // https://www.ulotki777.pl/
  { name: 'Ulotki777', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Jaktorowska 8 lok. U3, 01-202 Warszawa', phone: '+48 514 567 777', email: 'biuro@ulotki777.pl', website: 'https://www.ulotki777.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy: ulotki, materiały reklamowe, ksero, montaż reklam' },
  // https://www.wawadruk.pl/
  { name: 'WawaDruk', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Przasnyska 11 lok. U1B, 01-756 Warszawa', phone: '+48 22 639 30 42', email: 'sklep@wawadruk.pl', website: 'https://www.wawadruk.pl', types: ['offset', 'digital', 'online'], description: 'Zakład poligraficzny i drukarnia online: ulotki, wizytówki, plakaty, zaproszenia, dyplomy' },
  // https://xerografia.pl/
  { name: 'Xerografia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Młoda 13, 04-975 Warszawa', phone: '+48 22 470 39 95', email: 'xerografia@xerografia.pl', website: 'https://xerografia.pl', types: ['offset', 'digital', 'large', 'books', 'labels', 'online'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: wizytówki, ulotki, banery, plakaty, naklejki' },
  // https://izebra.pl/
  { name: 'iZebra', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Działdowska 3, 01-184 Warszawa', phone: '+48 663 244 441', email: 'projekty@i-zebra.pl', website: 'https://izebra.pl', types: ['digital', 'large', 'online'], description: 'Drukarnia online: wizytówki, ulotki, druk wielkoformatowy' },
  // https://vilpol.pl/
  { name: 'Vilpol', city: 'Wilków Polski', voivodeship: 'mazowieckie', address: 'Wilków Polski 74, 05-155 Leoncin', phone: '+48 600 297 297', email: 'vilpol@vilpol.pl', website: 'https://vilpol.pl', types: ['books', 'packaging'], description: 'Opakowania premium typu rigid box, akcydensy, systemy POS, druk dla wydawnictw' },
  // https://arway.waw.pl/
  { name: 'Arway', city: 'Wołomin', voivodeship: 'mazowieckie', address: 'ul. Kmicica 42, 05-200 Wołomin', phone: '+48 602 576 109', email: 'arway@arway.waw.pl', website: 'https://arway.waw.pl', types: ['offset', 'large', 'books'], description: 'Druk ulotek, plakatów, wizytówek, książek i banerów, tablice reklamowe' },
  // https://casparus.pl/
  { name: 'Casparus', city: 'Ząbki', voivodeship: 'mazowieckie', address: 'ul. Orla 8/74, 05-091 Ząbki', phone: '+48 22 119 98 00', email: 'biuro@casparus.pl', website: 'https://casparus.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, ksero, wizytówki, ulotki, pieczątki, wydruki solwentowe' },
  // https://siemieniak.pl/
  { name: 'Drukarnia Siemieniak', city: 'Ząbki', voivodeship: 'mazowieckie', address: null, phone: '+48 22 781 51 02', email: 'biuro@siemieniak.pl', website: 'https://siemieniak.pl', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: książki, druki reklamowe, ulotki, foldery' },
  // https://pudmax.pl/
  { name: 'Pudmax', city: 'Łazy', voivodeship: 'mazowieckie', address: 'al. Krakowska 184C, 05-552 Łazy', phone: '+48 727 777 724', email: 'kontakt@pudmax.pl', website: 'https://pudmax.pl', types: ['packaging', 'labels'], description: 'Produkcja opakowań kartonowych i tekturowych oraz etykiet' },
  // https://www.drukarnia-suchecki.pl/
  { name: 'Drukarnia Suchecki', city: 'Łomianki', voivodeship: 'mazowieckie', address: 'ul. Tadeusza Kościuszki 5, 05-092 Łomianki', phone: '+48 22 751 10 46', email: 'info@drukarnia-suchecki.pl', website: 'https://www.drukarnia-suchecki.pl', types: ['offset', 'digital', 'packaging', 'labels', 'online'], description: 'Druk offsetowy i cyfrowy: ulotki, wizytówki, kalendarze, katalogi, opakowania, hologramy' },
  // https://www.drukarnia-banerow.pl/
  { name: 'Drukarnia Advanced', city: 'Andrychów', voivodeship: 'małopolskie', address: null, phone: '+48 12 333 73 20', email: null, website: 'https://www.drukarnia-banerow.pl', types: ['large'], description: 'Druk banerów, siatek mesh, folii samoprzylepnych, billboardów' },
  // https://www.drukpress.pl/
  { name: 'Drukpress', city: 'Andrychów', voivodeship: 'małopolskie', address: 'ul. Garncarska 37, 34-120 Andrychów', phone: '+48 33 875 94 83', email: 'drukpress@drukpress.pl', website: 'https://www.drukpress.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels', 'online'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: wizytówki, ulotki, kalendarze, pieczątki' },
  // https://drukarniaprofit.pl/
  { name: 'Drukarnia Profit Media', city: 'Bochnia', voivodeship: 'małopolskie', address: 'ul. Partyzantów 22, 32-700 Bochnia', phone: '+48 14 611 30 55', email: null, website: 'https://drukarniaprofit.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy, wielkoformatowy i rolowy, introligatornia, materiały reklamowe' },
  // https://www.perfektdruk.com.pl/
  { name: 'Perfektdruk', city: 'Bochnia', voivodeship: 'małopolskie', address: 'ul. Wiśnicka 20, 32-700 Bochnia', phone: '+48 14 610 54 44', email: 'biuro@perfektdruk.com.pl', website: 'https://www.perfektdruk.com.pl', types: ['offset', 'packaging'], description: 'Produkcja opakowań z tektury, pudła klapowe i fasonowe, druk offsetowy' },
  // https://drukarniaoptima.pl/
  { name: 'Drukarnia Optima', city: 'Chrzanów', voivodeship: 'małopolskie', address: 'ul. Piastowska 15, 32-500 Chrzanów', phone: '+48 32 613 18 43', email: 'biuro@drukarniaoptima.pl', website: 'https://drukarniaoptima.pl', types: ['offset', 'digital', 'large'], description: 'Druk, ksero, banery reklamowe, usługi poligraficzne dla firm i klientów indywidualnych' },
  // https://dgart.net/
  { name: 'DG-art', city: 'Gorlice', voivodeship: 'małopolskie', address: 'ul. Wróblewskiego 16, 38-300 Gorlice', phone: '+48 18 353 56 72', email: 'dgart@hot.pl', website: 'https://dgart.net', types: ['large'], description: 'Druk wielkoformatowy: banery, plansze, tablice reklamowe; kasetony, oklejanie aut' },
  // https://www.mediaup.com.pl/
  { name: 'Mediaup', city: 'Korzenna', voivodeship: 'małopolskie', address: 'Korzenna 381e, 33-322 Korzenna', phone: '+48 515 755 575', email: 'info@mediaup.com.pl', website: 'https://www.mediaup.com.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, gadżety i odzież reklamowa' },
  // https://copylandia.pl/
  { name: 'COPY Landia', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Mogilska 20, 31-516 Kraków', phone: null, email: 'bok@copylandia.pl', website: 'https://copylandia.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk cyfrowy i wielkoformatowy, ksero A0, introligatornia, pieczątki' },
  // https://convex.com.pl/
  { name: 'Convex', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Kantorowicka 400, 31-763 Kraków', phone: '+48 507 123 265', email: 'biuro@convex.com.pl', website: 'https://convex.com.pl', types: ['packaging'], description: 'Opakowania kartonowe i tekturowe z nadrukiem: klapowe, wykrojnikowe, kaszerowane' },
  // https://poligrafia.krakow.pl/
  { name: 'Copy Druk', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. św. Filipa 8/1, 31-150 Kraków', phone: '+48 602 135 726', email: 'biuro@poligrafia.krakow.pl', website: 'https://poligrafia.krakow.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, niskonakładowy druk książek, pieczątki' },
  // https://www.copyshop.krakow.pl/
  { name: 'Copyshop', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Przemysłowa 12, 30-701 Kraków', phone: '+48 12 257 68 77', email: 'biuro@copyshop.krakow.pl', website: 'https://www.copyshop.krakow.pl', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy arkuszowy i wielkoformatowy, etykiety, naklejki; małe i duże nakłady' },
  // https://www.studiodobryprojekt.pl/
  { name: 'Dobry Projekt', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Aleksandry 20, 30-837 Kraków', phone: '+48 692 908 027', email: 'biuro@druk-projekt.pl', website: 'https://www.studiodobryprojekt.pl', types: ['large', 'labels', 'online'], description: 'Projekty graficzne i druk reklamowy online: wizytówki, ulotki, banery' },
  // https://anczyca.pl/
  { name: 'Drukarnia Anczyca', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Nad Drwiną 10, 30-741 Kraków', phone: '+48 517 052 934', email: 'dw@drukarnia-anczyca.com.pl', website: 'https://anczyca.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: książki i akcydensy' },
  // https://drukarniabeltrani.pl/
  { name: 'Drukarnia Beltrani', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Ciepłownicza 29, 31-574 Kraków', phone: '+48 503 183 600', email: 'zapytania@drukarniabeltrani.pl', website: 'https://drukarniabeltrani.pl', types: ['offset', 'books'], description: 'Druk offsetowy katalogów, książek i broszur w różnych oprawach' },
  // https://cyfra7.com/
  { name: 'Drukarnia CYFRA7', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Straszewskiego 1/2, 31-101 Kraków', phone: '+48 12 292 72 98', email: 'cyfra@cyfra7.com', website: 'https://cyfra7.com', types: ['offset', 'digital', 'large'], description: 'Druk arkuszowy i wielkoformatowy, introligatornia' },
  // https://www.gama.krakow.pl/
  { name: 'Drukarnia Cyfrowa Gama', city: 'Kraków', voivodeship: 'małopolskie', address: 'al. Bora-Komorowskiego 41, 31-876 Kraków', phone: null, email: 'serenada@gama.krakow.pl', website: 'https://www.gama.krakow.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, ulotki, broszury, plakaty, wydruki CAD, banery' },
  // https://www.dagradruk.pl/
  { name: 'Drukarnia Dagra', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Lazurowa 1, 31-343 Kraków', phone: '+48 12 635 17 79', email: null, website: 'https://www.dagradruk.pl', types: ['offset', 'digital'], description: 'Druk cyfrowy i offsetowy: materiały reklamowe, ulotki, wizytówki; introligatornia' },
  // https://drukgamma.pl/
  { name: 'Drukarnia Gamma', city: 'Kraków', voivodeship: 'małopolskie', address: 'Plac Lasoty 8, 30-539 Kraków', phone: '+48 12 423 54 73', email: 'biuro@drukgamma.pl', website: 'https://drukgamma.pl', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy, UV i offsetowy: plakaty, wizytówki, ulotki, etykiety, opakowania płyt CD' },
  // https://www.gomeo.com.pl/kontakt
  { name: 'Drukarnia Gomeo', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Na Zakolu Wisły 12A, 30-729 Kraków', phone: '+48 12 340 47 30', email: 'biuro@gomeo.com.pl', website: 'https://www.gomeo.com.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy; zamówienia przez sklep internetowy' },
  // https://drukarnia-krakowska.pl/
  { name: 'Drukarnia Krakowska', city: 'Kraków', voivodeship: 'małopolskie', address: null, phone: '+48 507 080 998', email: 'biuro@drukarnia-krakowska.pl', website: 'https://drukarnia-krakowska.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: ulotki, plakaty, wizytówki, roll-upy, katalogi' },
  // https://www.drukarnialuxor.pl/
  { name: 'Drukarnia Luxor', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Danusi Jurandówny 22, 30-398 Kraków', phone: '+48 502 292 540', email: 'biuro@drukarnialuxor.pl', website: 'https://www.drukarnialuxor.pl', types: ['offset'], description: 'Drukarnia offsetowa: kalendarze, torby papierowe, ulotki, wizytówki, plakaty, notesy' },
  // https://drukarniaopakowan.eu/
  { name: 'Drukarnia Opakowań Papillon', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Obrońców Modlina 9, 30-733 Kraków', phone: '+48 12 307 75 00', email: 'biuro@drukarniapapillon.pl', website: 'https://drukarniaopakowan.eu', types: ['offset', 'packaging', 'labels'], description: 'Druk opakowań kartonowych i kaszerowanych, etykiety' },
  // https://papirusek.pl/
  { name: 'Drukarnia Papirusek', city: 'Kraków', voivodeship: 'małopolskie', address: null, phone: null, email: 'biuro@papirusek.pl', website: 'https://papirusek.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk cyfrowy i wielkoformatowy, oprawa prac dyplomowych, ulotki, zaproszenia' },
  // https://drukarniareban.pl/
  { name: 'Drukarnia Reban', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Zabłocie 33, 30-701 Kraków', phone: '+48 602 136 847', email: 'rebanzablocie@gmail.com', website: 'https://drukarniareban.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk offsetowy i cyfrowy: ulotki, broszury, wizytówki, plakaty; zamówienia online' },
  // https://diamentdruk.pl/
  { name: 'Drukarnia Rubin', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Biskupińska 3A, 30-732 Kraków', phone: '+48 12 290 04 13', email: 'biuro@diamentdruk.pl', website: 'https://diamentdruk.pl', types: ['offset', 'digital', 'books', 'packaging'], description: 'Druk offsetowy i cyfrowy: katalogi, książki, uszlachetnienia' },
  // https://www.druk-vacat.pl/
  { name: 'Drukarnia Vacat', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Petrażyckiego 13, 30-399 Kraków', phone: null, email: 'vacat@druk-vacat.pl', website: 'https://www.druk-vacat.pl', types: ['offset', 'packaging', 'labels'], description: 'Druk offsetowy opakowań kartonowych i etykiet, sztancowanie, klejenie' },
  // https://etyflex.pl/
  { name: 'Etyflex', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Nad Drwiną 8A, 30-741 Kraków', phone: '+48 536 069 758', email: 'biuro@etyflex.pl', website: 'https://etyflex.pl', types: ['labels'], description: 'Etykiety na produkty w technice druku fleksograficznego' },
  // https://goblin-studio.pl/
  { name: 'Goblin Studio', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Niepokólczyckiego 1, 30-660 Kraków', phone: null, email: 'biuro@goblin-studio.pl', website: 'https://goblin-studio.pl', types: ['digital'], description: 'Druk cyfrowy: plakaty, ulotki, kalendarze, wizytówki; projekty graficzne' },
  // https://lobos.promo/
  { name: 'Lobos Promo', city: 'Kraków', voivodeship: 'małopolskie', address: 'al. Powstania Warszawskiego 15, 31-539 Kraków', phone: '+48 503 198 917', email: 'promo@lobos.pl', website: 'https://lobos.promo', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: wizytówki, ulotki, katalogi, plakaty, banery' },
  // https://mixim.pl/
  { name: 'Mixim', city: 'Kraków', voivodeship: 'małopolskie', address: 'al. 29 Listopada 75/1, 31-425 Kraków', phone: '+48 505 811 721', email: 'info@mixim.pl', website: 'https://mixim.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i UV, karty plastikowe, naklejki, ksero, pieczątki' },
  // https://www.okejdruk.pl/
  { name: 'OkejDRUK', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Balicka 18C, 30-149 Kraków', phone: '+48 782 606 789', email: 'druk@okejdruk.pl', website: 'https://www.okejdruk.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy, wizytówki, naklejki i etykiety, nadruki na kubkach i koszulkach' },
  // https://pspstudio.pl/
  { name: 'PSP Studio', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Fiołkowa 7, 31-457 Kraków', phone: '+48 725 552 577', email: 'pspstudioreklamy@gmail.com', website: 'https://pspstudio.pl', types: ['offset', 'digital', 'large'], description: 'Poligrafia i reklama: druk cyfrowy i wielkoformatowy, banery, tablice, naklejki' },
  // https://ptprint.pl/
  { name: 'Ptprint', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Karmelicka 21, 31-131 Kraków', phone: '+48 513 170 370', email: 'druk@ptprint.pl', website: 'https://ptprint.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, ksero, skanowanie, druk i oprawa prac' },
  // https://ulotki.pl/
  { name: 'Ulotki.pl', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Biskupińska 21, 30-732 Kraków', phone: '+48 12 415 15 16', email: 'bok@ulotki.pl', website: 'https://ulotki.pl', types: ['online'], description: 'Drukarnia internetowa: ulotki i druki reklamowe, druk ekspresowy w 24h' },
  // https://efmedia.pl/
  { name: 'eFmedia', city: 'Kęty', voivodeship: 'małopolskie', address: 'ul. Krakowska 96a, 32-650 Kęty', phone: '+48 510 815 291', email: 'biuro@efmedia.pl', website: 'https://efmedia.pl', types: ['large'], description: 'Wizytówki, ulotki, plakaty, teczki, banery, katalogi, kalendarze' },
  // https://www.dkh.com.pl/kontakt
  { name: 'Drukarnia Know-How', city: 'Modlnica', voivodeship: 'małopolskie', address: 'ul. Podchruście 17, 32-085 Modlnica', phone: '+48 12 622 85 60', email: null, website: 'https://www.dkh.com.pl', types: ['offset', 'books', 'packaging'], description: 'Druk offsetowy: katalogi, książki, czasopisma, akcydensy, opakowania kartonowe' },
  // https://www.bma.net.pl/
  { name: 'BMA Studio Reklamy', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Generała Józefa Bema 28, 33-300 Nowy Sącz', phone: '+48 607 522 567', email: 'biuro_bma@op.pl', website: 'https://www.bma.net.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, naklejki i etykiety, gadżety z nadrukiem UV' },
  // https://diagramdruk.pl/
  { name: 'Drukarnia Diagram Druk', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Jagiellońska 46, 33-300 Nowy Sącz', phone: '+48 18 414 95 38', email: 'biuro@diagramdruk.pl', website: 'https://diagramdruk.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy: kalendarze trójdzielne, wizytówki, ulotki, zaproszenia' },
  // https://drukarnialogos.pl/
  { name: 'Drukarnia Logos', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Tarnowska 32, 33-300 Nowy Sącz', phone: '+48 510 660 601', email: 'ptrzop.logos@gmail.com', website: 'https://drukarnialogos.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy dla firm: wizytówki, ulotki, broszury, naklejki' },
  // https://www.solut.com.pl/
  { name: 'Drukarnia Solut', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Wiśniowieckiego 114, 33-300 Nowy Sącz', phone: '+48 507 229 508', email: 'biuro@solut.com.pl', website: 'https://www.solut.com.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: ulotki, katalogi, kalendarze, opakowania, etykiety' },
  // https://agencjareklamowa.biz/
  { name: 'Koncept ART', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Emilii Plater 18, 33-300 Nowy Sącz', phone: '+48 504 796 663', email: 'info@agencjareklamowa.biz', website: 'https://agencjareklamowa.biz', types: ['large'], description: 'Druk wielkoformatowy, nadruki na odzieży, gadżety z logo, reklama świetlna' },
  // https://www.malapoligrafia.pl/
  { name: 'Mała Poligrafia', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Węgierska 18b, 33-300 Nowy Sącz', phone: '+48 600 355 030', email: 'drukarnia@malapoligrafia.pl', website: 'https://www.malapoligrafia.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy dla firm i klientów indywidualnych' },
  // https://etykieta.info.pl/
  { name: 'Grafpress', city: 'Olkusz', voivodeship: 'małopolskie', address: 'ul. Żuradzka 20C, 32-300 Olkusz', phone: '+48 32 754 32 32', email: 'biuro@grafpress.com.pl', website: 'https://etykieta.info.pl', types: ['digital', 'labels'], description: 'Etykiety samoprzylepne na rolce, naklejki, etykiety z kodem kreskowym' },
  // https://drukfeniks.pl/
  { name: 'Drukarnia Feniks', city: 'Oświęcim', voivodeship: 'małopolskie', address: 'ul. Powstańców Śląskich 29, 32-600 Oświęcim', phone: '+48 600 215 899', email: 'drukoswiecim@gmail.com', website: 'https://drukfeniks.pl', types: ['digital', 'large'], description: 'Druk cyfrowy: wizytówki, plakaty, banery, kalendarze, druki weselne, prace dyplomowe' },
  // https://express.org.pl/
  { name: 'Express Media', city: 'Oświęcim', voivodeship: 'małopolskie', address: 'ul. Generała Jarosława Dąbrowskiego 11a/1, 32-600 Oświęcim', phone: '+48 608 454 071', email: 'biuro@express.org.pl', website: 'https://express.org.pl', types: ['offset', 'large', 'online'], description: 'Ulotki, wizytówki, banery, szyldy, gadżety i odzież z logo; sklep internetowy' },
  // https://m8drukarnia.pl/
  { name: 'Drukarnia M8', city: 'Podłęże', voivodeship: 'małopolskie', address: 'Podłęże 83, 32-003 Podłęże', phone: '+48 12 421 03 35', email: 'biuro@m8drukarnia.pl', website: 'https://m8drukarnia.pl', types: ['offset', 'books', 'packaging'], description: 'Druk offsetowy, m.in. opakowania i książki' },
  // https://opax.pl/
  { name: 'OPAX', city: 'Przytkowice', voivodeship: 'małopolskie', address: 'Przytkowice 648, 34-141 Przytkowice', phone: null, email: 'opax@opax.pl', website: 'https://opax.pl', types: ['offset', 'packaging'], description: 'Produkcja opakowań z tektury litej i falistej, poligrafia reklamowa' },
  // https://graffitiart.pl/
  { name: 'Graffiti Art', city: 'Tarnowiec', voivodeship: 'małopolskie', address: 'Zawada 128c, 33-112 Tarnowiec', phone: '+48 792 198 118', email: 'kontakt@graffitiart.pl', website: 'https://graffitiart.pl', types: ['digital', 'large', 'online'], description: 'Drukarnia online: ulotki, wizytówki, plakaty, banery reklamowe, druk cyfrowy' },
  // https://redruk.pl/
  { name: 'Redruk', city: 'Tarnów', voivodeship: 'małopolskie', address: 'ul. Dąbrowskiego 22a, 33-100 Tarnów', phone: '+48 14 626 24 21', email: null, website: 'https://redruk.pl', types: ['digital', 'large'], description: 'Firma reklamowa: wydruki cyfrowe, billboardy, oklejanie samochodów, gadżety' },
  // https://www.studioarte.com.pl/
  { name: 'Studio Arte', city: 'Tarnów', voivodeship: 'małopolskie', address: 'ul. Konopnickiej 6, 33-100 Tarnów', phone: '+48 606 100 504', email: null, website: 'https://www.studioarte.com.pl', types: ['offset', 'digital', 'large'], description: 'Drukarnia i producent reklam: banery, ulotki, szyldy, reklama zewnętrzna i świetlna' },
  // https://www.unipress.com.pl/
  { name: 'Unipress', city: 'Tarnów', voivodeship: 'małopolskie', address: 'ul. Beckera 3, 33-110 Tarnów', phone: '+48 14 626 22 35', email: 'druk@unipress.com.pl', website: 'https://www.unipress.com.pl', types: ['packaging', 'labels'], description: 'Opakowania z nadrukiem, etykiety, materiały POS, ulotki, katalogi, uszlachetnianie druku' },
  // https://www.conceptad.pl/
  { name: 'Concept Advertising', city: 'Wieliczka', voivodeship: 'małopolskie', address: 'ul. Dębowa 23B, 32-020 Wieliczka', phone: '+48 511 555 536', email: 'biuro@conceptad.pl', website: 'https://www.conceptad.pl', types: ['digital', 'labels'], description: 'Cyfrowy druk etykiet na rolkach w niskich, średnich i wysokich nakładach' },
  // https://cdgraf.pl/kontakt/
  { name: 'Centrum Druku GRAF', city: 'Węgrzce', voivodeship: 'małopolskie', address: 'ul. Zapole 4, 32-086 Węgrzce', phone: '+48 12 285 74 99', email: 'biuro@cdgraf.pl', website: 'https://cdgraf.pl', types: ['offset', 'books'], description: 'Druk offsetowy: książki, albumy, czasopisma, katalogi, broszury, kalendarze' },
  // https://euroart.pl/
  { name: 'Euro-Art', city: 'Węgrzce', voivodeship: 'małopolskie', address: 'ul. Warszawska 7a, 32-086 Węgrzce', phone: '+48 600 981 905', email: 'biuro@euroart.pl', website: 'https://euroart.pl', types: ['large'], description: 'Druk wielkoformatowy, oznakowanie firm, reklama na samochodach, montaż reklam' },
  // https://gaba.net.pl/
  { name: 'GABA Reklama', city: 'Brzeg', voivodeship: 'opolskie', address: 'ul. Jana Pawła II 2, 49-300 Brzeg', phone: '+48 509 629 611', email: 'gaba.reklama@gmail.com', website: 'https://gaba.net.pl', types: ['digital', 'large'], description: 'Wydruki cyfrowe i wielkoformatowe, gadżety i odzież reklamowa' },
  // https://archiq.com.pl/
  { name: 'Archiq', city: 'Kluczbork', voivodeship: 'opolskie', address: 'ul. Piłsudskiego 4a, 46-200 Kluczbork', phone: '+48 606 437 913', email: 'kontakt@archiq.com.pl', website: 'https://archiq.com.pl', types: ['large'], description: 'Druk fotograficzny i wielkoformatowy, banery, projektowanie graficzne' },
  // https://e-fotodruk.pl/
  { name: 'Drukarnia Fotodruk', city: 'Krapkowice', voivodeship: 'opolskie', address: 'ul. Opolska 79A, 47-300 Krapkowice', phone: '+48 77 446 76 60', email: 'drukarnia@e-fotodruk.pl', website: 'https://e-fotodruk.pl', types: ['offset', 'large', 'online'], description: 'Druk wielkoformatowy: banery, szyldy, fototapety, oklejanie samochodów' },
  // https://sady.net.pl/
  { name: 'Drukarnia Sady', city: 'Krapkowice', voivodeship: 'opolskie', address: 'os. Sady 2, 47-303 Krapkowice', phone: '+48 77 466 70 24', email: 'drukarnia@sady.net.pl', website: 'https://sady.net.pl', types: ['large'], description: 'Usługi poligraficzne, oklejanie samochodów firmowych' },
  // https://www.grafdruk.pl/
  { name: 'GrafDruk', city: 'Kędzierzyn-Koźle', voivodeship: 'opolskie', address: 'ul. Tuwima 23, 47-225 Kędzierzyn-Koźle', phone: '+48 77 488 67 52', email: 'info@grafdruk.pl', website: 'https://www.grafdruk.pl', types: ['offset', 'digital'], description: 'Druk offsetowy, sitowy, UV i cyfrowy, grafika reklamowa' },
  // https://mirlo.pl/
  { name: 'MIRLO', city: 'Namysłów', voivodeship: 'opolskie', address: 'Rychnów 47 C, 46-100 Namysłów', phone: '+48 600 680 082', email: 'mirlo@mirlo.pl', website: 'https://mirlo.pl', types: ['large'], description: 'Druk wielkoformatowy, nadruki na koszulkach, grawer laserowy, haft, naklejki' },
  // https://sol-druk.pl/
  { name: 'Sol-Druk', city: 'Namysłów', voivodeship: 'opolskie', address: 'ul. 1 Maja 12, 46-112 Namysłów', phone: '+48 509 296 915', email: null, website: 'https://sol-druk.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy i cyfrowy: ulotki, plakaty, wizytówki, banery' },
  // https://awa.nysa.pl/
  { name: 'AWA', city: 'Nysa', voivodeship: 'opolskie', address: 'ul. Wrocławska 15, 48-300 Nysa', phone: '+48 77 433 68 11', email: 'awanysa@onet.pl', website: 'https://awa.nysa.pl', types: ['large'], description: 'Druk wielkoformatowy, wizytówki, pieczątki, banery, plakaty, ulotki, szyldy' },
  // https://apak.com.pl/
  { name: 'APAK', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Niemodlińska 81, 45-864 Opole', phone: null, email: 'firma@apak.com.pl', website: 'https://apak.com.pl', types: ['labels'], description: 'Etykiety samoprzylepne i rolki kasowe z nadrukiem, folie termotransferowe' },
  // https://eurocent.opole.pl/
  { name: 'Eurocent', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Luboszycka 34, 45-215 Opole', phone: '+48 77 441 07 77', email: 'biuro@eurocent.opole.pl', website: 'https://eurocent.opole.pl', types: ['offset', 'digital', 'large'], description: 'Drukarnia i agencja reklamowa: materiały reklamowe, druk wielkoformatowy' },
  // https://lrps.pl/
  { name: 'LR Print Solutions', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Michała Korneckiego 99B, 45-109 Opole', phone: '+48 794 226 161', email: 'biuro@lrps.pl', website: 'https://lrps.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk wielkoformatowy: banery, naklejki, etykiety, wydruki na folii, ulotki' },
  // https://opolgraf.com.pl/kontakt/
  { name: 'Opolgraf', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Niedziałkowskiego 8-12, 45-085 Opole', phone: '+48 77 454 52 44', email: null, website: 'https://opolgraf.com.pl', types: ['offset', 'books'], description: 'Drukarnia dziełowa: książki w oprawie miękkiej i twardej, czasopisma, akcydensy' },
  // https://www.wideprint.pl/kontakt/
  { name: 'WidePrint', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Borysławska 2, 45-316 Opole', phone: '+48 77 541 84 45', email: 'biuro@wideprint.pl', website: 'https://www.wideprint.pl', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy, offsetowy i cyfrowy: banery, siatki, folie, ulotki, katalogi' },
  // https://drukprudnik.pl/
  { name: 'drukprudnik.pl', city: 'Prudnik', voivodeship: 'opolskie', address: 'ul. Słowicza 2a, 48-200 Prudnik', phone: '+48 77 543 25 55', email: 'zamowienia@drukprudnik.pl', website: 'https://drukprudnik.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Etykiety, materiały reklamowe i wydruki wielkoformatowe dla firm' },
  // https://drukarnia29.pl/
  { name: 'Drukarnia29', city: 'Strzelce Opolskie', voivodeship: 'opolskie', address: null, phone: '+48 720 029 029', email: 'biuro@drukarnia29.pl', website: 'https://drukarnia29.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy' },
  // https://www.drukarnia-triada.pl/
  { name: 'Drukarnia Triada', city: 'Boguchwała', voivodeship: 'podkarpackie', address: 'ul. Kolejowa 15, 36-040 Boguchwała', phone: '+48 604 469 611', email: null, website: 'https://www.drukarnia-triada.pl', types: ['offset', 'digital', 'labels'], description: 'Druk offsetowy i cyfrowy: etykiety, katalogi, gazetki, kalendarze, wizytówki, ulotki' },
  // https://drukarnia.geokart.com.pl/kontakt/
  { name: 'Drukarnia Geokart-International', city: 'Krasne', voivodeship: 'podkarpackie', address: 'Krasne 178A, 36-007 Krasne', phone: '+48 607 642 693', email: 'drukarnia@geokart.com.pl', website: 'https://drukarnia.geokart.com.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: mapy, książki, albumy, czasopisma, katalogi, kalendarze' },
  // https://focusgraf.pl/
  { name: 'Focus Graf', city: 'Przemyśl', voivodeship: 'podkarpackie', address: 'ul. Jasińskiego 32, 37-700 Przemyśl', phone: '+48 16 677 40 30', email: 'biuro@focusgraf.pl', website: 'https://focusgraf.pl', types: ['large'], description: 'Agencja reklamowa z drukarnią: druk, oklejanie samochodów, gadżety, wycinanie laserowe' },
  // https://www.sanset.pl/
  { name: 'Sanset', city: 'Przemyśl', voivodeship: 'podkarpackie', address: 'ul. Bakończycka 7, 37-700 Przemyśl', phone: '+48 663 058 828', email: 'bok@sanset.pl', website: 'https://www.sanset.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia internetowa: druk wielkoformatowy, cyfrowy i offsetowy, banery, ulotki' },
  // https://banery-rzeszow.eu/
  { name: 'Banery-Rzeszów.eu', city: 'Rzeszów', voivodeship: 'podkarpackie', address: 'ul. Rynek 17/M2, 35-060 Rzeszów', phone: '+48 730 830 933', email: 'zamowienia@banery-rzeszow.eu', website: 'https://banery-rzeszow.eu', types: ['large'], description: 'Druk wielkoformatowy: banery, siatki mesh, tablice reklamowe, flagi' },
  // https://drukarniacreative.pl/
  { name: 'Creative Partner', city: 'Rzeszów', voivodeship: 'podkarpackie', address: 'ul. Sikorskiego 91, 35-304 Rzeszów', phone: '+48 17 785 28 23', email: 'biuro@drukarniacreative.pl', website: 'https://drukarniacreative.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: wizytówki, ulotki, katalogi, naklejki, banery' },
  // https://www.multidruk.pl/kontakt.html
  { name: 'Drukarnia Multidruk', city: 'Rzeszów', voivodeship: 'podkarpackie', address: 'ul. T. Boya-Żeleńskiego 23, 35-105 Rzeszów', phone: '+48 17 863 36 54', email: 'info@multidruk.pl', website: 'https://www.multidruk.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: ulotki, foldery, katalogi, notesy, kalendarze' },
  // https://spidruk.pl/kontakt/
  { name: 'Drukarnia Spidruk', city: 'Rzeszów', voivodeship: 'podkarpackie', address: 'ul. T. Boya-Żeleńskiego 16, 35-105 Rzeszów', phone: '+48 17 857 57 35', email: 'biuro@spidruk.pl', website: 'https://spidruk.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: foldery, katalogi, książki, etykiety' },
  // https://plotex.pl/
  { name: 'Plotex', city: 'Rzeszów', voivodeship: 'podkarpackie', address: 'ul. Lawendowa 14, 35-605 Rzeszów', phone: '+48 606 833 143', email: 'biuro@plotex.pl', website: 'https://plotex.pl', types: ['offset', 'digital', 'large'], description: 'Ulotki, wizytówki, banery, zaproszenia, kalendarze, gadżety reklamowe' },
  // https://www.superdrukarnia.pl/
  { name: 'SuperDrukarnia', city: 'Rzeszów', voivodeship: 'podkarpackie', address: 'ul. Skromna 19, 35-332 Rzeszów', phone: '+48 733 315 000', email: 'biuro@superdrukarnia.pl', website: 'https://www.superdrukarnia.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: ulotki, wizytówki, naklejki, banery, plakaty' },
  // https://www.knapdruk.pl/
  { name: 'Knap-Druk', city: 'Stalowa Wola', voivodeship: 'podkarpackie', address: 'Agatówka, ul. Słoneczna 9, 37-464 Stalowa Wola', phone: '+48 15 844 34 12', email: 'biuro@knapdruk.pl', website: 'https://www.knapdruk.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy: ulotki, katalogi, gazetki, teczki, kalendarze' },
  // https://kossta-poligrafia.pl/
  { name: 'Kossta-Poligrafia', city: 'Stalowa Wola', voivodeship: 'podkarpackie', address: 'ul. Solidarności 8, 37-450 Stalowa Wola', phone: '+48 579 499 299', email: 'biuro@kossta-poligrafia.pl', website: 'https://kossta-poligrafia.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, usługi poligraficzne i ksero' },
  // https://www.lukpak.pl/
  { name: 'LukPak', city: 'Sędziszów Małopolski', voivodeship: 'podkarpackie', address: 'ul. Modra 3, 39-120 Sędziszów Małopolski', phone: '+48 605 278 300', email: 'biuro@lukpak.pl', website: 'https://www.lukpak.pl', types: ['packaging'], description: 'Opakowania kartonowe: kartony klapowe, fasonowe i wysyłkowe, opakowania z nadrukiem' },
  // https://grafit-augustow.pl/
  { name: 'Grafit', city: 'Augustów', voivodeship: 'podlaskie', address: null, phone: '+48 505 003 116', email: 'grafit.augustow@interia.pl', website: 'https://grafit-augustow.pl', types: ['large'], description: 'Wydruki wielkoformatowe, banery, szyldy, ulotki, wizytówki, pieczątki' },
  // https://alfadruk24.pl/
  { name: 'AlfaDruk24', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Warszawska 21 lok. 11, 15-062 Białystok', phone: '+48 504 987 610', email: 'biuro@alfadruk24.pl', website: 'https://alfadruk24.pl', types: ['digital'], description: 'Druk cyfrowy, ksero, zdjęcia do dokumentów, materiały reklamowe' },
  // https://all-druk.pl/kontakt
  { name: 'All-Druk', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Gen. W. Andersa 38, 15-113 Białystok', phone: '+48 85 732 19 30', email: 'druk@all-druk.pl', website: 'https://all-druk.pl', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Druk cyfrowy i offsetowy: książki, katalogi, kalendarze, etykiety, opakowania kartonowe' },
  // https://www.bzgraf.pl/kontakt/
  { name: 'Białostockie Zakłady Graficzne (BZGraf)', city: 'Białystok', voivodeship: 'podlaskie', address: 'Aleja 1000-lecia Państwa Polskiego 2, 15-111 Białystok', phone: '+48 85 675 29 06', email: 'dyrekcja@bzgraf.pl', website: 'https://www.bzgraf.pl', types: ['offset', 'books'], description: 'Druk offsetowy i oprawa książek: oprawa twarda, miękka i zintegrowana' },
  // https://interdruk.pl/kontakt
  { name: 'Inter Druk', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Dolistowska 5, 15-197 Białystok', phone: '+48 85 676 99 40', email: null, website: 'https://interdruk.pl', types: ['offset', 'digital', 'large', 'packaging'], description: 'Druk offsetowy opakowań: kosmetyczne, spożywcze, farmaceutyczne; displaye i standy' },
  // https://reklama.grajewo.net.pl/sklep/
  { name: 'KK Design', city: 'Grajewo', voivodeship: 'podlaskie', address: 'ul. Kilińskiego 12, 19-200 Grajewo', phone: '+48 723 971 312', email: null, website: 'https://reklama.grajewo.net.pl', types: ['large', 'online'], description: 'Banery, plakaty, roll-upy, naklejki, nadruki DTF i haft na odzieży, ksero A0' },
  // https://twoj-druk.pl/
  { name: 'Twój Druk', city: 'Kleosin', voivodeship: 'podlaskie', address: 'ul. Tuwima 11, 16-001 Kleosin', phone: null, email: 'biuro@twoj-druk.pl', website: 'https://twoj-druk.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, kalendarze, koszulki, oklejanie aut' },
  // https://rdcs.pl/
  { name: 'RDCS', city: 'Suwałki', voivodeship: 'podlaskie', address: 'ul. Przytorowa 19, 16-400 Suwałki', phone: '+48 87 566 66 92', email: 'biuro@rdcs.pl', website: 'https://rdcs.pl', types: ['large'], description: 'Banery, siatki, flagi, rollupy, wizytówki, teczki ofertowe, koperty firmowe' },
  // https://xpression.com.pl/
  { name: 'Xpression', city: 'Suwałki', voivodeship: 'podlaskie', address: 'ul. Północna 46A, 16-400 Suwałki', phone: '+48 87 566 74 98', email: 'xpression@xpression.com.pl', website: 'https://xpression.com.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Obsługa poligraficzna i reklamowa: druk wielkoformatowy, opakowania, etykiety, kalendarze' },
  // https://bodruk.pl/
  { name: 'Drukarnia BoDruk', city: 'Łomża', voivodeship: 'podlaskie', address: 'ul. Łąkowa 3, 18-400 Łomża', phone: '+48 86 216 31 03', email: 'bok@bodruk.pl', website: 'https://bodruk.pl', types: ['offset', 'digital', 'large', 'books', 'labels', 'online'], description: 'Druk cyfrowy i offsetowy: wizytówki, ulotki, broszury, książki, plakaty, kalendarze' },
  // https://gmcpolska.pl/
  { name: 'GMC Polska', city: 'Łomża', voivodeship: 'podlaskie', address: 'ul. Poznańska 90, 18-400 Łomża', phone: '+48 518 680 341', email: 'biuro@gmcpolska.pl', website: 'https://gmcpolska.pl', types: ['offset', 'digital', 'online'], description: 'Druk cyfrowy i offsetowy: wizytówki, ulotki, kalendarze, gadżety, torby, oklejanie witryn' },
  // https://topdruk24.pl/
  { name: 'Top Druk', city: 'Łomża', voivodeship: 'podlaskie', address: 'ul. Nowogrodzka 151A, 18-400 Łomża', phone: '+48 86 473 02 12', email: 'bok@topdruk24.pl', website: 'https://topdruk24.pl', types: ['offset', 'digital', 'books', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, kalendarze, kartki świąteczne, katalogi' },
  // https://konkretstudio.pl/
  { name: 'Konkretstudio', city: 'Bolszewo', voivodeship: 'pomorskie', address: 'ul. Główna 1C, 84-239 Bolszewo', phone: '+48 507 150 881', email: 'biuro@konkretstudio.pl', website: 'https://konkretstudio.pl', types: ['large'], description: 'Druk wielkoformatowy, reklama zewnętrzna, odzież i gadżety reklamowe' },
  // https://drukarnia-antena.pl/
  { name: 'Drukarnia Cyfrowa Antena', city: 'Chwaszczyno', voivodeship: 'pomorskie', address: 'ul. Gdyńska 131, 80-209 Chwaszczyno', phone: '+48 58 552 84 18', email: 'biuro@antenadruk.pl', website: 'https://drukarnia-antena.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, etykiety samoprzylepne, opakowania, kalendarze' },
  // https://b52.com.pl/
  { name: 'B52', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Schuberta 1A/3, 80-171 Gdańsk', phone: '+48 668 169 178', email: 'b52@b52.com.pl', website: 'https://b52.com.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, wielkoformatowy i UV, szyldy, kasetony, litery 3D, produkcja reklam' },
  // https://drukarniabaltycka.com.pl/kontakt/
  { name: 'Drukarnia Bałtycka', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Wosia Budzysza 7, 80-612 Gdańsk', phone: '+48 603 433 151', email: null, website: 'https://drukarniabaltycka.com.pl', types: ['offset'], description: 'Druk rolowy heat-set: gazety, czasopisma, katalogi, materiały reklamowe' },
  // https://grafica.com.pl/
  { name: 'Drukarnia Grafica', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Cefeusza 16, 80-299 Gdańsk', phone: '+48 58 661 74 94', email: null, website: 'https://grafica.com.pl', types: ['offset', 'digital', 'books', 'labels'], description: 'Druk offsetowy i cyfrowy: wizytówki, papier firmowy, teczki, ulotki, foldery, katalogi' },
  // https://harbor.com.pl/
  { name: 'Drukarnia Harbor', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Sienna 50, 80-605 Gdańsk', phone: '+48 535 515 019', email: 'biuro@harbor.com.pl', website: 'https://harbor.com.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, ulotki, plakaty, naklejki, rollupy' },
  // https://misiuro.pl/
  { name: 'Drukarnia Misiuro', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Gdańska 29, 80-518 Gdańsk', phone: '+48 58 342 26 18', email: 'biuro@misiuro.pl', website: 'https://misiuro.pl', types: ['offset', 'digital', 'books', 'labels'], description: 'Druk offsetowy do B1 i cyfrowy do A3+: ulotki, plakaty, katalogi, kalendarze, książki' },
  // https://normex.pl/kontakt-drukarnia-gdansk/
  { name: 'Drukarnia Normex', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Geodetów 8, 80-298 Gdańsk', phone: '+48 58 341 04 83', email: 'biuro@normex.pl', website: 'https://normex.pl', types: ['offset', 'books', 'labels'], description: 'Druk offsetowy: książki, katalogi, czasopisma, kalendarze, etykiety, akcydensy' },
  // https://drukarniatrojmiasto.pl/
  { name: 'Drukarnia Trójmiasto', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Chełmińska 55, 80-299 Gdańsk', phone: '+48 539 281 253', email: 'kontakt@drukarniatrojmiasto.pl', website: 'https://drukarniatrojmiasto.pl', types: ['large', 'books', 'labels', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, plakaty, roll-upy' },
  // https://grafton.com.pl/
  { name: 'Grafton', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Lubczykowa 50, 80-177 Gdańsk', phone: '+48 570 171 707', email: 'kontakt@grafton.com.pl', website: 'https://grafton.com.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Studio graficzne i drukarnia online: ulotki, wizytówki, katalogi, druk wielkoformatowy' },
  // https://mr-copy.pl/
  { name: 'MR. COPY', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'al. Grunwaldzka 82, 80-244 Gdańsk', phone: '+48 515 152 997', email: 'recepcja@mr-copy.pl', website: 'https://mr-copy.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, wielkoformatowy, UV i DTF: wizytówki, ulotki, banery, prace dyplomowe' },
  // https://media-vision.com.pl/
  { name: 'Media Vision', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Śnieżna 5, 80-554 Gdańsk', phone: '+48 58 340 49 00', email: 'biuro@media-vision.com.pl', website: 'https://media-vision.com.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, kampanie reklamowe' },
  // https://studiointro.pl/
  { name: 'Studio Intro', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Romana Dmowskiego 10BC, 80-264 Gdańsk', phone: '+48 533 372 564', email: 'info@studiointro.pl', website: 'https://studiointro.pl', types: ['digital'], description: 'Druk cyfrowy, druk plakatów, naświetlanie CTF' },
  // https://witograf.pl/
  { name: 'Wito-Graf', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Pilotów 3/42, 80-460 Gdańsk', phone: '+48 58 344 37 92', email: null, website: 'https://witograf.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy: plakaty, zaproszenia, naklejki, ulotki' },
  // https://gryfcentrum.pl/
  { name: 'Centrum Graficzne GRYF', city: 'Gdynia', voivodeship: 'pomorskie', address: 'ul. Morska 81-87, 81-225 Gdynia', phone: '+48 58 558 62 40', email: null, website: 'https://gryfcentrum.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, ksero, plotowanie, oprawa prac dyplomowych' },
  // https://pdcmyk.pl/
  { name: 'PDCMYK', city: 'Gdynia', voivodeship: 'pomorskie', address: 'ul. Sportowa 8a, 81-300 Gdynia', phone: '+48 690 460 469', email: 'biuro@pdcmyk.pl', website: 'https://pdcmyk.pl', types: ['large'], description: 'Druk wielkoformatowy, fototapety, naklejki, reklama zewnętrzna, oklejanie' },
  // https://www.podsloniem.pl/
  { name: 'Pod Słoniem', city: 'Gdynia', voivodeship: 'pomorskie', address: 'ul. Morska 38, 81-333 Gdynia', phone: '+48 732 134 782', email: 'info@podsloniem.pl', website: 'https://www.podsloniem.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy i wielkoformatowy, ksero wielkoformatowe, banery, wizytówki, ulotki' },
  // https://studioport.pl/
  { name: 'Studio Port', city: 'Gdynia', voivodeship: 'pomorskie', address: 'ul. Wielkopolska 246, 81-531 Gdynia', phone: '+48 606 721 650', email: 'biuro@studioport.pl', website: 'https://studioport.pl', types: ['large', 'labels'], description: 'Druk wielkoformatowy i UV: naklejki, banery, roll-upy, plakaty, oklejanie witryn' },
  // https://trojwizja.pl/
  { name: 'Trójwizja', city: 'Gdynia', voivodeship: 'pomorskie', address: 'ul. Cyprysowa 1A, 81-521 Gdynia', phone: '+48 533 338 007', email: 'biuro@trojwizja.pl', website: 'https://trojwizja.pl', types: ['large', 'labels', 'online'], description: 'Drukarnia online i studio graficzne: banery, foldery, broszury, naklejki, gadżety' },
  // https://www.xpoint.com.pl/
  { name: 'XPoint', city: 'Gdynia', voivodeship: 'pomorskie', address: 'ul. Żwirki i Wigury 8b/1, 81-393 Gdynia', phone: '+48 58 661 15 22', email: 'drukarnia@xpoint.com.pl', website: 'https://www.xpoint.com.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, wydruki wielkoformatowe, kopiowanie, skanowanie i oprawa dokumentów' },
  // https://www.multi-druk.pl/
  { name: 'Multi-Druk', city: 'Kartoszyno', voivodeship: 'pomorskie', address: 'ul. Przemysłowa 7, Kartoszyno, 84-110 Krokowa', phone: '+48 58 774 10 92', email: 'info@multi-druk.pl', website: 'https://www.multi-druk.pl', types: ['offset', 'packaging'], description: 'Produkcja opakowań kartonowych z nadrukiem, kalendarze, ulotki, materiały poligraficzne' },
  // https://www.bernardinum.com.pl/
  { name: 'Bernardinum', city: 'Pelplin', voivodeship: 'pomorskie', address: 'ul. Bpa Dominika 11, 83-130 Pelplin', phone: '+48 58 536 17 57', email: 'drukarnia@bernardinum.com.pl', website: 'https://www.bernardinum.com.pl', types: ['books'], description: 'Wydawnictwo z drukarnią: druk książek i czasopism' },
  // https://gamar-kartony.pl/
  { name: 'Gamar', city: 'Pelplin', voivodeship: 'pomorskie', address: 'ul. Świerkowa 13, 83-130 Pelplin', phone: '+48 58 536 15 89', email: 'biuro@gamar-kartony.pl', website: 'https://gamar-kartony.pl', types: ['packaging'], description: 'Produkcja kartonów i opakowań tekturowych, także z nadrukiem' },
  // https://sunny.gda.pl/
  { name: 'Sunny', city: 'Pogórze', voivodeship: 'pomorskie', address: 'ul. Wiejska 23, 81-198 Pogórze', phone: '+48 504 966 345', email: 'biuro@sunny.gda.pl', website: 'https://sunny.gda.pl', types: ['digital', 'large'], description: 'Wydruki wielkoformatowe, banery, reklama zewnętrzna, projekty graficzne' },
  // https://b3project.com/
  { name: 'B3Project', city: 'Pruszcz Gdański', voivodeship: 'pomorskie', address: 'ul. Tczewska 24, 83-000 Pruszcz Gdański', phone: '+48 58 522 07 38', email: 'biuro@b3project.com', website: 'https://b3project.com', types: ['offset', 'digital', 'large', 'packaging'], description: 'Druk offsetowy, cyfrowy, solwentowy i UV; specjalność: opakowania' },
  // https://piramidadruk.pl/
  { name: 'Drukarnia Piramida', city: 'Pruszcz Gdański', voivodeship: 'pomorskie', address: 'ul. Kołłątaja 8, 83-000 Pruszcz Gdański', phone: '+48 502 200 248', email: 'info@piramidadruk.pl', website: 'https://piramidadruk.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy: etykiety, naklejki, ulotki, wizytówki, plakaty' },
  // https://www.diamond-druk.pl/
  { name: 'Diamond-Druk', city: 'Rokocin', voivodeship: 'pomorskie', address: 'Rokocin 4D, 83-200 Rokocin', phone: '+48 535 266 112', email: 'drukarnia@diamond-druk.pl', website: 'https://www.diamond-druk.pl', types: ['digital', 'large', 'books', 'packaging', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, banery, plakaty, katalogi i gazetki' },
  // https://bwm.pl/
  { name: 'BWM Studio', city: 'Rumia', voivodeship: 'pomorskie', address: 'ul. Abrahama 12, 84-230 Rumia', phone: '+48 509 667 564', email: 'studio@bwm.pl', website: 'https://bwm.pl', types: ['offset', 'large', 'books', 'labels'], description: 'Druk etykiet, książek, ulotek, wizytówek i akcydensów, druk wielkoformatowy i na tkaninach' },
  // https://hi-media.pl/
  { name: 'Hi-Media', city: 'Rumia', voivodeship: 'pomorskie', address: 'ul. Dąbrowskiego 40, 84-230 Rumia', phone: '+48 535 877 288', email: 'kontakt@hi-media.pl', website: 'https://hi-media.pl', types: ['digital', 'large'], description: 'Druk materiałów reklamowych, gadżety, znakowanie odzieży, strony internetowe' },
  // https://polidruk.com/
  { name: 'Polidruk', city: 'Rębiechowo', voivodeship: 'pomorskie', address: 'ul. Brzozowa 10, 80-297 Rębiechowo', phone: '+48 58 346 10 24', email: 'biuro@polidruk.com', website: 'https://polidruk.com', types: ['digital', 'large'], description: 'Pieczątki, poligrafia, odzież z nadrukiem, gadżety reklamowe, kalendarze' },
  // https://digital1.pl/
  { name: 'Digital 1', city: 'Sopot', voivodeship: 'pomorskie', address: 'ul. T. Kościuszki 9, 81-704 Sopot', phone: '+48 510 444 333', email: 'info@digital1.pl', website: 'https://digital1.pl', types: ['offset', 'digital', 'large', 'packaging', 'online'], description: 'Drukarnia internetowa: druk cyfrowy, offsetowy, wielkoformatowy, opakowania, gadżety' },
  // https://www.express-druk.pl/
  { name: 'Express-Druk', city: 'Starogard Gdański', voivodeship: 'pomorskie', address: 'ul. Tadeusza Kościuszki 54, 83-200 Starogard Gdański', phone: '+48 601 686 997', email: 'druk@express-druk.pl', website: 'https://www.express-druk.pl', types: ['digital'], description: 'Druk cyfrowy: ulotki, wizytówki, zaproszenia, plakaty, materiały firmowe, teczki' },
  // https://lasercolor.pl/
  { name: 'Laser Color', city: 'Słupsk', voivodeship: 'pomorskie', address: 'ul. Armii Krajowej 38A, 76-200 Słupsk', phone: '+48 59 842 93 10', email: null, website: 'https://lasercolor.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy, ulotki, wizytówki, banery, ksero, wydruki rysunków technicznych' },
  // https://mobile-plus.pl/
  { name: 'Mobile Plus', city: 'Słupsk', voivodeship: 'pomorskie', address: 'ul. Westerplatte 7, 76-200 Słupsk', phone: '+48 609 100 129', email: 'biuro@mobile-plus.pl', website: 'https://mobile-plus.pl', types: ['large'], description: 'Druk banerów i materiałów reklamowych, projekty graficzne, strony www' },
  // https://romipres.pl/
  { name: 'Romipres', city: 'Słupsk', voivodeship: 'pomorskie', address: 'ul. Koszalińska 5i, 76-200 Słupsk', phone: '+48 59 845 69 33', email: 'biuro@romipres.pl', website: 'https://romipres.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, pieczątki, projekty' },
  // https://szeroko.pl/
  { name: 'Szeroko.pl', city: 'Wejherowo', voivodeship: 'pomorskie', address: 'ul. Przemysłowa 17C, 84-200 Wejherowo', phone: '+48 668 407 640', email: 'info@szeroko.pl', website: 'https://szeroko.pl', types: ['large', 'packaging'], description: 'Agencja reklamowa z drukarnią: druk wielkoformatowy, kalendarze, reklama zewnętrzna' },
  // https://gloprint.pl/
  { name: 'GloPrint', city: 'Bielice', voivodeship: 'warmińsko-mazurskie', address: 'Bielice 21, 13-330 Krotoszyny', phone: '+48 691 688 894', email: 'kontakt@gloprint.pl', website: 'https://gloprint.pl', types: ['digital', 'large'], description: 'Druk ulotek, zaproszeń, dyplomów, kartek świątecznych, papieru firmowego i plakatów' },
  // https://drukarnia.elk.pl/
  { name: 'Goodidea Print', city: 'Ełk', voivodeship: 'warmińsko-mazurskie', address: 'ul. Wojska Polskiego 70/U3, 19-300 Ełk', phone: '+48 507 327 607', email: 'biuro@goodidea.im', website: 'https://drukarnia.elk.pl', types: ['large', 'labels', 'online'], description: 'Druk reklamowy: wizytówki, ulotki, plakaty, banery, roll-upy, naklejki' },
  // https://eristo.pl/
  { name: 'Eristo', city: 'Gronowo Górne', voivodeship: 'warmińsko-mazurskie', address: 'ul. Agatowa 5, 82-310 Gronowo Górne', phone: '+48 55 237 90 00', email: 'biuro@eristo.pl', website: 'https://eristo.pl', types: ['large'], description: 'Pracownia reklam: druk wielkoformatowy, szyldy, neony, oklejanie pojazdów' },
  // https://www.bib.olsztyn.pl/
  { name: 'BiB', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Zakole 17, 10-699 Olsztyn', phone: '+48 696 653 007', email: 'biuro@bib.com.pl', website: 'https://www.bib.olsztyn.pl', types: ['large'], description: 'Wizytówki, pieczątki, banery i reklamy' },
  // https://drukarniacyfrowa.olsztyn.pl/
  { name: 'Drukarnia Cyfrowa Olsztyn', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Warszawska 105, 10-701 Olsztyn', phone: '+48 89 535 43 54', email: 'druk@drukarniacyfrowa.olsztyn.pl', website: 'https://drukarniacyfrowa.olsztyn.pl', types: ['digital'], description: 'Drukarnia cyfrowa, usługi poligraficzne' },
  // https://gutgraf.pl/kontakt/
  { name: 'Drukarnia Gutgraf', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Bałtycka 131, 10-176 Olsztyn', phone: '+48 89 523 81 01', email: 'gutgraf@gutgraf.pl', website: 'https://gutgraf.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy, druk i oprawa książek, foldery, katalogi, ulotki' },
  // https://drukarniajn.pl/
  { name: 'Drukarnia Niestępscy', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Poprzeczna 13B, 10-282 Olsztyn', phone: '+48 606 259 260', email: 'drukarniajn@drukarniajn.pl', website: 'https://drukarniajn.pl', types: ['offset', 'digital', 'large'], description: 'Usługi poligraficzne: druk offsetowy i cyfrowy, wizytówki, ulotki' },
  // https://www.drukowanieulotek.pl/
  { name: 'DrukowanieUlotek.pl', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Sokola 6c, 11-041 Olsztyn', phone: '+48 733 854 180', email: 'info@drukowanieulotek.pl', website: 'https://www.drukowanieulotek.pl', types: ['offset', 'digital', 'large', 'packaging', 'online'], description: 'Drukarnia internetowa: katalogi, ulotki, plakaty, wizytówki, opakowania' },
  // https://druk.olsztyn.pl/
  { name: 'Introdruk', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Żniwna 53, 10-810 Olsztyn', phone: '+48 89 527 17 29', email: 'intro@druk.olsztyn.pl', website: 'https://druk.olsztyn.pl', types: ['offset', 'digital', 'labels'], description: 'Druk offsetowy i cyfrowy, introligatornia: wizytówki, ulotki, teczki, druki, etykiety' },
  // https://drukarniamastergraf.pl/
  { name: 'Mastergraf', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Edwarda Mroza 13 lok. G, 10-692 Olsztyn', phone: '+48 89 541 21 59', email: 'mastergraf.olsztyn@wp.pl', website: 'https://drukarniamastergraf.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, ksero, wizytówki, ulotki, plakaty, banery, oprawa prac' },
  // https://www.ozgraf.com.pl/kontakt/
  { name: 'OZGraf Olsztyńskie Zakłady Graficzne', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Towarowa 2, 10-417 Olsztyn', phone: '+48 89 533 43 80', email: 'ozgraf@ozgraf.com.pl', website: 'https://www.ozgraf.com.pl', types: ['offset', 'books'], description: 'Druk offsetowy i oprawa książek: twarda, zintegrowana, miękka i zeszytowa' },
  // https://drukarniaostroda.pl/
  { name: 'Drukarnia Ostróda', city: 'Ostróda', voivodeship: 'warmińsko-mazurskie', address: 'ul. Piastowska 4/85, 14-100 Ostróda', phone: '+48 730 061 813', email: 'kontakt@drukarniaostroda.pl', website: 'https://drukarniaostroda.pl', types: ['large', 'labels', 'online'], description: 'Naklejki, etykiety, banery, plakaty, wizytówki, ulotki, druk wielkoformatowy' },
  // https://sprecograf.pl/kontakt/
  { name: 'Drukarnia Spręcograf', city: 'Spręcowo', voivodeship: 'warmińsko-mazurskie', address: 'Spręcowo 17 A, 11-001 Dywity', phone: '+48 89 512 00 92', email: 'druk@sprecograf.pl', website: 'https://sprecograf.pl', types: ['offset', 'digital', 'books', 'packaging'], description: 'Druk offsetowy i cyfrowy: książki, kalendarze, opakowania, ulotki, katalogi' },
  // https://www.drukarniaonline.pl/
  { name: 'DrukarniaOnline.pl', city: 'Węgorzewo', voivodeship: 'warmińsko-mazurskie', address: 'ul. Krzywa 2, 11-600 Węgorzewo', phone: '+48 87 427 00 33', email: 'bok@drukarniaonline.pl', website: 'https://www.drukarniaonline.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, kalendarze, foldery, plakaty, banery' },
  // https://www.maag24.pl/
  { name: 'MAAG24.pl', city: 'Biskupice', voivodeship: 'wielkopolskie', address: 'ul. Pyłkowa 2, 62-007 Biskupice', phone: '+48 789 100 009', email: 'drukarnia@maag24.pl', website: 'https://www.maag24.pl', types: ['large', 'labels', 'online'], description: 'Drukarnia internetowa: naklejki, etykiety, wizytówki, plakaty, druk wielkoformatowy' },
  // https://netbox.group/
  { name: 'Netbox', city: 'Czachorowo', voivodeship: 'wielkopolskie', address: 'Czachorowo 54, 63-800 Gostyń', phone: '+48 65 575 81 00', email: 'kontakt@netbox.com.pl', website: 'https://netbox.group', types: ['offset', 'packaging'], description: 'Produkcja opakowań z tektury litej i kaszerowanej z nadrukiem offsetowym' },
  // https://drukujsam.pl/
  { name: 'DrukujSam', city: 'Czarnków', voivodeship: 'wielkopolskie', address: 'Grzępy 50, 64-700 Czarnków', phone: '+48 61 610 30 31', email: null, website: 'https://drukujsam.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'online'], description: 'Drukarnia internetowa: druk offsetowy, cyfrowy i reklamowy' },
  // https://www.copypoint.pl/
  { name: 'CopyPoint', city: 'Gniezno', voivodeship: 'wielkopolskie', address: null, phone: '+48 61 425 01 45', email: null, website: 'https://www.copypoint.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, wielkoformatowy i offsetowy: wizytówki, banery, zaproszenia' },
  // https://drukarniadozor.pl/
  { name: 'Drukarnia Dozór', city: 'Gniezno', voivodeship: 'wielkopolskie', address: 'ul. Czarnieckiego 18/20, 62-200 Gniezno', phone: '+48 61 428 66 78', email: 'drukarnia@dozor.pl', website: 'https://drukarniadozor.pl', types: ['offset', 'digital', 'large', 'packaging'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: ulotki, katalogi, plakaty, teczki, kalendarze' },
  // https://majorczykdruk.pl/
  { name: 'Drukarnia Majorczyk', city: 'Gniezno', voivodeship: 'wielkopolskie', address: 'ul. Kawiary 54, 62-200 Gniezno', phone: '+48 61 426 15 88', email: null, website: 'https://majorczykdruk.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk opakowań (cyfrowy i offsetowy), etykiet, zawieszek, arkusze plano' },
  // https://www.agmisdruk.pl/
  { name: 'agmis druk', city: 'Gniezno', voivodeship: 'wielkopolskie', address: 'ul. Spichrzowa 4a, 62-200 Gniezno', phone: '+48 509 325 843', email: 'biuro@agmisdruk.pl', website: 'https://www.agmisdruk.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: katalogi, ulotki, teczki, etykiety, opakowania z nadrukiem' },
  // https://finitoreklama.pl/
  { name: 'Finito', city: 'Gostyń', voivodeship: 'wielkopolskie', address: 'ul. Ogrodowa 9, 63-800 Gostyń', phone: '+48 731 977 433', email: 'biuro@finitoreklama.pl', website: 'https://finitoreklama.pl', types: ['offset', 'digital', 'large'], description: 'Druki cyfrowe i offsetowe: bilety, kalendarze, katalogi, ulotki, plakaty, teczki' },
  // https://druk-plus.pl/
  { name: 'DRUK PLUS', city: 'Janikowo', voivodeship: 'wielkopolskie', address: 'ul. Gnieźnieńska 26/28, Janikowo, 62-006 Kobylnica', phone: '+48 502 056 154', email: null, website: 'https://druk-plus.pl', types: ['offset', 'digital', 'packaging'], description: 'Druk cyfrowy i offsetowy dla firm, opakowania, uszlachetnianie i obróbka' },
  // https://dnj.pl/
  { name: 'Drukarnia DNJ', city: 'Jarocin', voivodeship: 'wielkopolskie', address: 'ul. Poznańska 33, 63-200 Jarocin', phone: '+48 62 747 17 37', email: 'biuro@dnj.pl', website: 'https://dnj.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: etykiety, opakowania, katalogi, broszury, gazety, kalendarze' },
  // https://drukarnia.24studio.pl/
  { name: 'Drukarnia 24studio.pl', city: 'Kalisz', voivodeship: 'wielkopolskie', address: 'ul. Czaszkowska 8, 62-800 Kalisz', phone: '+48 62 727 20 12', email: 'kontakt@24studio.pl', website: 'https://drukarnia.24studio.pl', types: ['offset', 'digital', 'large'], description: 'Ulotki, wizytówki, plakaty, katalogi, broszury, banery, zaproszenia, pieczątki' },
  // https://www.ledografik.pl/
  { name: 'Ledo Grafik', city: 'Kalisz', voivodeship: 'wielkopolskie', address: 'ul. Księdza Józefa Sieradzana 9, 62-800 Kalisz', phone: null, email: 'reklama@ledografik.pl', website: 'https://www.ledografik.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: druki CMR, kalendarze, ulotki, banery' },
  // https://agencjaespero.pl/
  { name: 'Agencja Reklamowa Espero', city: 'Konin', voivodeship: 'wielkopolskie', address: 'ul. Młodzieżowa 24, 62-510 Konin', phone: '+48 501 134 999', email: 'agencjaespero@autograf.pl', website: 'https://agencjaespero.pl', types: ['offset', 'digital', 'large'], description: 'Druk reklamowy i wielkoformatowy, poligrafia, billboardy, reklama zewnętrzna' },
  // https://drukarnia.konin.pl/
  { name: 'Drukarnia Konin', city: 'Konin', voivodeship: 'wielkopolskie', address: 'ul. Wiosny Ludów 1, 62-500 Konin', phone: '+48 608 378 860', email: 'biuro@drukarnia.konin.pl', website: 'https://drukarnia.konin.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Drukarnia cyfrowa ze sklepem online: ulotki, wizytówki, pieczątki, kalendarze, banery' },
  // https://www.strefatworcza.pl/
  { name: 'Strefa Twórcza', city: 'Konin', voivodeship: 'wielkopolskie', address: 'ul. Szarotki 4, 62-510 Konin', phone: '+48 63 249 02 78', email: 'biuro@strefatworcza.pl', website: 'https://www.strefatworcza.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy, wielkoformatowy i offsetowy, pracownia fotografii' },
  // https://www.transdruk.pl/
  { name: 'Drukarnia Trans-Druk', city: 'Kraśnica', voivodeship: 'wielkopolskie', address: 'Kraśnica 84, 62-590 Golina', phone: '+48 63 245 83 31', email: 'transdruk@transdruk.pl', website: 'https://www.transdruk.pl', types: ['offset', 'books'], description: 'Drukarnia dziełowa offsetowa: druk książek i publikacji dla wydawnictw' },
  // https://jw.pl/
  { name: 'JW.pl', city: 'Kępa', voivodeship: 'wielkopolskie', address: 'ul. Mirabelkowa 25, 64-500 Kępa', phone: '+48 793 708 077', email: 'bm@jw.pl', website: 'https://jw.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk cyfrowy: katalogi, książki, druk wielkoformatowy' },
  // https://libra-wrd.pl/
  { name: 'Libra', city: 'Leszno', voivodeship: 'wielkopolskie', address: 'ul. Jagiellońska 4, 64-100 Leszno', phone: '+48 65 529 90 97', email: null, website: 'https://libra-wrd.pl', types: ['digital'], description: 'Druk cyfrowy, ksero i pieczątki' },
  // https://graficolor.com.pl/
  { name: 'Graficolor', city: 'Ostrów Wielkopolski', voivodeship: 'wielkopolskie', address: 'ul. Staroprzygodzka 137, 63-400 Ostrów Wielkopolski', phone: '+48 62 505 70 67', email: 'biuro@graficolor.com.pl', website: 'https://graficolor.com.pl', types: ['digital'], description: 'Reklama w punkcie sprzedaży, reklama zewnętrzna, naklejki, druki dedykowane, poligrafia' },
  // https://www.drukomat.pl/
  { name: 'Drukomat', city: 'Piła', voivodeship: 'wielkopolskie', address: 'ul. Wypoczynkowa 13, 64-920 Piła', phone: '+48 22 211 12 22', email: 'kontakt@drukomat.pl', website: 'https://www.drukomat.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels', 'online'], description: 'Drukarnia internetowa: wizytówki, kalendarze, ulotki, plakaty, katalogi, wielki format' },
  // https://elso.pl/
  { name: 'ELSO', city: 'Piła', voivodeship: 'wielkopolskie', address: 'ul. Szybowników 11, 64-920 Piła', phone: '+48 67 214 80 00', email: 'biuro@elso.pl', website: 'https://elso.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Ulotki, gazetki reklamowe, katalogi, notesy, broszury, książki, banery, druk na folii' },
  // https://sferadruku.pl/
  { name: 'Sfera Druku', city: 'Pleszew', voivodeship: 'wielkopolskie', address: null, phone: '+48 514 823 908', email: 'info@sferadruku.pl', website: 'https://sferadruku.pl', types: ['digital', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, druk wielkoformatowy' },
  // https://axosdruk.eu/
  { name: 'Axos Druk', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Kopanina 2, 60-105 Poznań', phone: '+48 510 679 420', email: 'biuro@axosgroup.eu', website: 'https://axosdruk.eu', types: ['digital', 'large', 'packaging', 'labels'], description: 'Druk cyfrowy: wizytówki, ulotki, katalogi, banery, etykiety, opakowania, kalendarze' },
  // https://banery-poznan.pl/
  { name: 'Banery Poznań', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'os. Bolesława Chrobrego 7C/77, 60-681 Poznań', phone: '+48 61 666 10 52', email: 'kontakt@banery-poznan.pl', website: 'https://banery-poznan.pl', types: ['large'], description: 'Druk wielkoformatowy: banery, siatki mesh, szyldy, tablice, roll-upy, flagi; montaż' },
  // https://betmor.pl/
  { name: 'Drukarnia Betmor', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Chlebowa 16, 61-003 Poznań', phone: '+48 733 776 776', email: 'handlowy@betmor.pl', website: 'https://betmor.pl', types: ['offset', 'digital', 'large', 'packaging'], description: 'Druk offsetowy i cyfrowy: opakowania, pudełka kartonowe, katalogi, broszury' },
  // https://drukarnia.edica.pl/kontakt/
  { name: 'Drukarnia Edica', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Forteczna 3, 61-362 Poznań', phone: '+48 61 653 03 03', email: null, website: 'https://drukarnia.edica.pl', types: ['books'], description: 'Druk i oprawa książek: oprawa twarda i broszurowa, komiksy, książki dla dzieci' },
  // https://www.empir.poznan.pl/
  { name: 'Drukarnia Empir', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Sczanieckiej 14a, 60-216 Poznań', phone: '+48 61 865 33 72', email: 'empir@empir.poznan.pl', website: 'https://www.empir.poznan.pl', types: ['offset', 'large', 'books', 'packaging'], description: 'Druk offsetowy: katalogi, foldery, książki, kalendarze, ulotki, opakowania' },
  // https://drukarnia.piorotusz.pl/
  { name: 'Drukarnia Piórotusz', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Kotowo 61A, 60-009 Poznań', phone: '+48 790 642 767', email: 'drukarnia@piorotusz.pl', website: 'https://drukarnia.piorotusz.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy UV' },
  // https://wieland.com.pl/
  { name: 'Drukarnia Wieland', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Ziębicka 17, 60-164 Poznań', phone: '+48 61 639 50 60', email: 'office@wieland.com.pl', website: 'https://wieland.com.pl', types: ['offset', 'digital', 'large', 'books', 'online'], description: 'Druk cyfrowy, offsetowy i UV: ulotki, katalogi, książki, etykiety, banery, roll-upy' },
  // https://www.kseroa0.pl/
  { name: 'KseroA0', city: 'Poznań', voivodeship: 'wielkopolskie', address: null, phone: '+48 531 610 996', email: 'druk@kseroa0.pl', website: 'https://www.kseroa0.pl', types: ['digital', 'large'], description: 'Druk i ksero A0, wydruki CAD, skanowanie wielkoformatowe, druk reklamowy' },
  // https://madimo.pl/
  { name: 'MADIMO Drukarnia', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Daleka 16, 60-124 Poznań', phone: '+48 61 448 54 54', email: 'drukarnia@madimo.pl', website: 'https://madimo.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: katalogi, książki, opakowania, wizytówki' },
  // https://www.mjp.eu/
  { name: 'MJP Drukarnia', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Romana Maya 30, 61-371 Poznań', phone: '+48 61 867 52 32', email: 'biuro@mjpdruk.pl', website: 'https://www.mjp.eu', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: opakowania, etykiety, katalogi, książki' },
  // https://www.openprint.pl/
  { name: 'OpenPrint.pl', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Małachowskiego 10, 61-129 Poznań', phone: '+48 605 202 022', email: 'kontakt@openprint.pl', website: 'https://www.openprint.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels', 'online'], description: 'Drukarnia internetowa: katalogi, ulotki, wizytówki, druk wielkoformatowy, opakowania' },
  // https://polinter.pl/
  { name: 'Polinter', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Promienista 3b, 60-288 Poznań', phone: '+48 602 636 094', email: 'biuro@polinter.pl', website: 'https://polinter.pl', types: ['offset', 'digital', 'labels'], description: 'Druk offsetowy i cyfrowy: etykiety, podkłady pod torty' },
  // https://print-poznan.pl/
  { name: 'Print Centrum Druku', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Emilii Sczanieckiej 6/2u, 60-216 Poznań', phone: '+48 792 612 233', email: 'biuro@print-poznan.pl', website: 'https://print-poznan.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, wydruki wielkoformatowe, plotowanie CAD, naklejki na ścianę' },
  // https://vmgprint.pl/
  { name: 'VMG Print', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Unii Lubelskiej 1, 61-249 Poznań', phone: null, email: 'biuro@vmg.pl', website: 'https://vmgprint.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Drukarnia offsetowa z certyfikatami ISO 9001:2015 i FSC' },
  // https://vega-cd.pl/
  { name: 'Vega', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Karpińskiej 16, 60-462 Poznań', phone: '+48 601 706 645', email: null, website: 'https://vega-cd.pl', types: ['offset', 'digital', 'packaging'], description: 'Tłoczenie i nadruk płyt CD/DVD, druk opakowań do płyt, usługi drukarni' },
  // https://zakladgraficzny.up.poznan.pl/
  { name: 'Zakład Graficzny UPP', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Wojska Polskiego 67, 60-625 Poznań', phone: '+48 61 846 62 55', email: 'zakgraf@up.poznan.pl', website: 'https://zakladgraficzny.up.poznan.pl', types: ['offset', 'digital', 'books'], description: 'Drukarnia uczelniana: druk książek i publikacji, komputerowe przygotowanie do druku' },
  // https://druk-24.com.pl/
  { name: 'Druk-24', city: 'Siekierki Małe', voivodeship: 'wielkopolskie', address: 'ul. Jasińska 19, 62-020 Siekierki Małe', phone: '+48 452 442 390', email: null, website: 'https://druk-24.com.pl', types: ['large', 'labels', 'online'], description: 'Drukarnia online: banery, roll-upy, ścianki reklamowe, druk wielkoformatowy' },
  // https://pawdruk.pl/kontakt/
  { name: 'Paw Druk', city: 'Suchy Las', voivodeship: 'wielkopolskie', address: 'ul. Obornicka 49A, 62-002 Suchy Las', phone: '+48 61 843 38 10', email: 'biuro@pawdruk.pl', website: 'https://pawdruk.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy, cyfrowy, UV i sitodruk: opakowania, etykiety, druki reklamowe' },
  // https://www.drukarniasrem.pl/
  { name: 'Drukarnia Tomczak', city: 'Śrem', voivodeship: 'wielkopolskie', address: 'ul. Roweckiego 35, 63-100 Śrem', phone: '+48 61 284 12 08', email: 'biuro@drukarniasrem.pl', website: 'https://www.drukarniasrem.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy: materiały reklamowe, ulotki, banery, plakaty, katalogi, etykiety, naklejki' },
  // https://galeris.pl/pl/
  { name: 'Grupa Galeris', city: 'Śrem', voivodeship: 'wielkopolskie', address: 'ul. Wojska Polskiego 5/1, 63-100 Śrem', phone: '+48 515 419 615', email: 'biuro@galeris.pl', website: 'https://galeris.pl', types: ['large', 'labels'], description: 'Wydruki wielkoformatowe, banery, ulotki, wizytówki, pieczątki, gadżety reklamowe' },
  // https://poligrafia24.com.pl/
  { name: 'S&S Poligrafia', city: 'Śrem', voivodeship: 'wielkopolskie', address: 'ul. Sikorskiego 39, 63-100 Śrem', phone: '+48 506 034 529', email: 'biuro@poligrafia24.com.pl', website: 'https://poligrafia24.com.pl', types: ['offset', 'digital'], description: 'Drukarnia i introligatornia: druk offsetowy i cyfrowy, usługi introligatorskie' },
  // https://abedik.com.pl/
  { name: 'Abedik', city: 'Żerniki', voivodeship: 'wielkopolskie', address: 'ul. Gutenberga 5, 62-023 Żerniki', phone: '+48 61 624 61 00', email: 'zapytania@abedik.com.pl', website: 'https://abedik.com.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy książek w oprawie miękkiej i twardej' },
  // https://drukarniabsprint.pl/
  { name: 'B&S Print', city: 'Goleniów', voivodeship: 'zachodniopomorskie', address: 'Żdżary 16A, 72-100 Goleniów', phone: '+48 91 407 31 65', email: 'biuro@drukarniabsprint.pl', website: 'https://drukarniabsprint.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy i offsetowy: wizytówki, ulotki, katalogi, teczki, notesy, etykiety' },
  // https://praxisprint.eu/
  { name: 'PraxisPrint', city: 'Goleniów', voivodeship: 'zachodniopomorskie', address: 'ul. Prosta 31, Łozienica, 72-100 Goleniów', phone: null, email: 'biuro@praxisprint.eu', website: 'https://praxisprint.eu', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, różne techniki nadruku' },
  // https://drukarnia-koszalin.pl/
  { name: 'Drukarnia A-Plus', city: 'Koszalin', voivodeship: 'zachodniopomorskie', address: 'ul. Barlickiego 23B, 75-077 Koszalin', phone: '+48 94 716 44 56', email: 'biuro@drukarnia-koszalin.pl', website: 'https://drukarnia-koszalin.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, reklama zewnętrzna, systemy wystawiennicze' },
  // https://drukarnia-opakowania.pl/
  { name: 'Minipak', city: 'Stargard', voivodeship: 'zachodniopomorskie', address: 'ul. Różana 2A, 73-110 Stargard', phone: '+48 698 920 920', email: 'biuro@drukarnia-opakowania.pl', website: 'https://drukarnia-opakowania.pl', types: ['packaging'], description: 'Opakowania kartonowe z nadrukiem dla farmacji, suplementów i kosmetyków' },
  // https://booksfactory.pl/kontakt
  { name: 'Books Factory', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Cukrowa 22, 71-004 Szczecin', phone: '+48 91 886 22 60', email: 'info@booksfactory.pl', website: 'https://booksfactory.pl', types: ['digital', 'books', 'online'], description: 'Drukarnia cyfrowa online: druk książek' },
  // https://www.cooldesigner.pl/
  { name: 'Cooldesigner', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Małe Błonia 7/1, 71-779 Szczecin', phone: '+48 91 307 78 00', email: 'biuro@cooldesigner.pl', website: 'https://www.cooldesigner.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Wizytówki, ulotki, plakaty, druk wielkoformatowy, projekty graficzne' },
  // https://copyland.com.pl/
  { name: 'Copyland', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Jagiellońska 29, 70-365 Szczecin', phone: '+48 91 484 00 47', email: 'copyland@copyland.com.pl', website: 'https://copyland.com.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: ulotki, plakaty, roll-upy, rysunki techniczne' },
  // https://dotprint.pl/
  { name: 'DotPrint', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: null, phone: '+48 91 819 99 73', email: 'biuro@dotprint.pl', website: 'https://dotprint.pl', types: ['online'], description: 'Drukarnia internetowa' },
  // https://drucker.pl/
  { name: 'Drukarnia Drucker', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'Ustowo 40d, 70-001 Szczecin', phone: '+48 91 482 51 65', email: 'drucker@drucker.pl', website: 'https://drucker.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk cyfrowy i offsetowy: etykiety, katalogi, broszury, kalendarze, pudełka, druki HoReCa' },
  // https://kadruk.pl/kontakt/
  { name: 'Drukarnia KAdruk', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Rapackiego 2, 71-467 Szczecin', phone: '+48 91 439 00 64', email: 'info@kadruk.com.pl', website: 'https://kadruk.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: książki, katalogi, opakowania' },
  // https://zapol.com.pl/kontakt/
  { name: 'Drukarnia Zapol', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'al. Piastów 42, 71-062 Szczecin', phone: '+48 91 435 19 00', email: 'biuro@zapol.com.pl', website: 'https://zapol.com.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: książki, katalogi, kalendarze, opakowania' },
  // https://ghg.pl/
  { name: 'Graphic House', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Zyndrama z Maszkowic, 71-024 Szczecin', phone: '+48 91 483 46 76', email: 'ghouse@ghg.pl', website: 'https://ghg.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Druk offsetowy i cyfrowy: katalogi szyte i klejone, publikacje, opakowania' },
  // https://krantom.pl/
  { name: 'Krantom', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Wilcza 1E, 1F, 1G, 71-661 Szczecin', phone: '+48 91 852 49 76', email: 'krantom@krantom.eu', website: 'https://krantom.pl', types: ['large'], description: 'Druk UV LED na szkle i materiałach płaskich, produkcja i montaż reklam, frezowanie CNC' },
  // https://www.krolewicz.com.pl/
  { name: 'Królewicz Drukarnia', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Rapackiego 3/1c, 71-467 Szczecin', phone: null, email: 'druk@krolewicz.com.pl', website: 'https://www.krolewicz.com.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: etykiety, opakowania, wizytówki, ulotki, plakaty' },
  // https://plikdruk.pl/
  { name: 'Plikdruk.pl', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'al. Wyzwolenia 18, 70-554 Szczecin', phone: '+48 91 489 55 40', email: 'druk@plikdruk.pl', website: 'https://plikdruk.pl', types: ['digital'], description: 'Druk cyfrowy, ksero, wizytówki, pieczątki, oprawa prac, skanowanie' },
  // https://printa.com.pl/
  { name: 'Printa', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'al. Wojska Polskiego 64, 70-479 Szczecin', phone: null, email: 'szczecin@printa.com.pl', website: 'https://printa.com.pl', types: ['offset', 'large'], description: 'Wizytówki, ulotki, banery, katalogi, gadżety reklamowe' },
  // https://pedzel.szczecin.pl/
  { name: 'Pędzel Reklama', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Kruszwicka 16, 71-043 Szczecin', phone: '+48 506 493 724', email: 'biuro@pedzel.szczecin.pl', website: 'https://pedzel.szczecin.pl', types: ['large'], description: 'Druk bezpośredni UV na PCV, piankach, kartonie i kompozycie, druk wielkoformatowy' },
  // https://versoprint.pl/
  { name: 'Versoprint', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Boh. Warszawy 40, 70-342 Szczecin', phone: '+48 91 488 47 87', email: 'biuro@versoprint.pl', website: 'https://versoprint.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'online'], description: 'Druk cyfrowy i offsetowy: wizytówki, papier firmowy, teczki, ulotki, opakowania' },
  // https://asgraf.com.pl/
  { name: 'Asgraf', city: 'Szczecinek', voivodeship: 'zachodniopomorskie', address: 'Dalęcino 42C, 78-400 Szczecinek', phone: '+48 94 712 75 00', email: 'asgraf@asgraf.com', website: 'https://asgraf.com.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk reklamowy i wielkoformatowy, banery, reklama zewnętrzna i świetlna' },
  // https://drukland.pl/
  { name: 'Drukland', city: 'Świeszyno', voivodeship: 'zachodniopomorskie', address: 'Niekłonice 1c, 76-024 Świeszyno', phone: '+48 606 889 471', email: null, website: 'https://drukland.pl', types: ['offset', 'digital', 'large'], description: 'Wizytówki, ulotki, plakaty, banery, druk wielkoformatowy, poligrafia dla firm' },
  // https://colorcopy.pl/
  { name: 'Color Copy', city: 'Świnoujście', voivodeship: 'zachodniopomorskie', address: 'ul. Jana Matejki 34, 72-610 Świnoujście', phone: '+48 784 912 032', email: 'colorcopy@colorcopy.pl', website: 'https://colorcopy.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, ksero, wydruki CAD, usługi biurowe' },
  // https://maagdruk.com.pl/
  { name: 'Drukarnia Maagdruk', city: 'Świnoujście', voivodeship: 'zachodniopomorskie', address: 'ul. Bohaterów Września 49, 72-600 Świnoujście', phone: '+48 91 321 44 66', email: 'drukarnia@maagdruk.com.pl', website: 'https://maagdruk.com.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: ulotki, broszury, plakaty, książki, pieczątki, introligatornia' },
  // https://www.colorovo.com/
  { name: 'Colorovo', city: 'Aleksandrów Łódzki', voivodeship: 'łódzkie', address: 'ul. Wojska Polskiego 33, 95-070 Aleksandrów Łódzki', phone: '+48 690 906 042', email: null, website: 'https://www.colorovo.com', types: ['offset'], description: 'Sitodruk farbami rozpuszczalnikowymi, akrylowymi i plastizolami' },
  // https://www.arpaprint.pl/
  { name: 'Arpaprint', city: 'Bełchatów', voivodeship: 'łódzkie', address: 'ul. Przemysłowa 4, 97-400 Bełchatów', phone: '+48 605 566 071', email: 'biuro@arpaprint.pl', website: 'https://www.arpaprint.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Etykiety samoprzylepne na rolce, druk cyfrowy, offsetowy i wielkoformatowy' },
  // https://megadrukarnia.pl/
  { name: 'Mega Drukarnia', city: 'Bełchatów', voivodeship: 'łódzkie', address: 'ul. Głuchowskiego 16, 97-400 Bełchatów', phone: '+48 504 441 517', email: 'biuro@megadrukarnia.pl', website: 'https://megadrukarnia.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: wizytówki, ulotki, katalogi, banery' },
  // https://www.drukarnia.arplast.com.pl/
  { name: 'Arplast', city: 'Pabianice', voivodeship: 'łódzkie', address: 'ul. Kresowa 7/9, 95-200 Pabianice', phone: '+48 42 227 02 24', email: 'arplast@arplast.com.pl', website: 'https://www.drukarnia.arplast.com.pl', types: ['packaging'], description: 'Druk opakowań foliowych: folie, torebki i laminaty z nadrukiem' },
  // https://cdsprint.pl/
  { name: 'CDSprint', city: 'Pabianice', voivodeship: 'łódzkie', address: 'ul. Konopnickiej 17, 95-200 Pabianice', phone: '+48 785 313 777', email: null, website: 'https://cdsprint.pl', types: ['large'], description: 'Druk wielkoformatowy: banery, roll-upy, plakaty, fototapety, oklejanie pojazdów i witryn' },
  // https://colorfield.pl/page/
  { name: 'Colorfield', city: 'Pabianice', voivodeship: 'łódzkie', address: 'ul. Partyzancka 180, 95-200 Pabianice', phone: null, email: 'biuro@colorfield.pl', website: 'https://colorfield.pl', types: ['large', 'online'], description: 'Druk wielkoformatowy: flagi reklamowe, windery, systemy wystawiennicze' },
  // https://drukarnia17.pl/
  { name: 'Drukarnia17', city: 'Pabianice', voivodeship: 'łódzkie', address: 'ul. Poprzeczna 17, 95-200 Pabianice', phone: '+48 570 005 370', email: 'info@drukarnia17.pl', website: 'https://drukarnia17.pl', types: ['digital'], description: 'Druk sublimacyjny na tkaninach, druk metrażowy i wykrojów' },
  // https://www.genesisart.pl/
  { name: 'Genesis Art', city: 'Pabianice', voivodeship: 'łódzkie', address: 'ul. Żwirki i Wigury 19a, 95-200 Pabianice', phone: '+48 690 907 237', email: 'info@genesisart.pl', website: 'https://www.genesisart.pl', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy, UV, cyfrowy, offsetowy, na PCV i tekstyliach' },
  // https://ardruk.pl/
  { name: 'ArDruk', city: 'Piotrków Trybunalski', voivodeship: 'łódzkie', address: null, phone: null, email: 'ardruk@wp.pl', website: 'https://ardruk.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy: ulotki, kalendarze, tablice reklamowe, druki firmowe' },
  // https://www.drukarniaunidruk.pl/
  { name: 'Uni-Druk', city: 'Piotrków Trybunalski', voivodeship: 'łódzkie', address: null, phone: '+48 44 648 84 86', email: 'biuro@drukarniaunidruk.pl', website: 'https://www.drukarniaunidruk.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, etykiety, druki CMR, tablice BHP' },
  // https://www.lumadruk.pl/
  { name: 'LumaDruk', city: 'Radomsko', voivodeship: 'łódzkie', address: 'ul. Kolejowa 8B, 97-500 Radomsko', phone: '+48 695 625 690', email: 'druk@lumadruk.pl', website: 'https://www.lumadruk.pl', types: ['large'], description: 'Katalogi, foldery, kalendarze reklamowe, gadżety, grawerowanie laserowe' },
  // https://zggraf.pl/
  { name: 'Drukarnia Graf', city: 'Sieradz', voivodeship: 'łódzkie', address: 'ul. Reymonta 61, 98-200 Sieradz', phone: '+48 43 822 36 93', email: 'zggraf@zggraf.pl', website: 'https://zggraf.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druki offsetowe i cyfrowe, poligrafia, introligatorstwo' },
  // https://www.mdruk-sieradz.pl/
  { name: 'M Druk', city: 'Sieradz', voivodeship: 'łódzkie', address: 'ul. Kwiatowa 21, 98-200 Sieradz', phone: '+48 602 556 327', email: null, website: 'https://www.mdruk-sieradz.pl', types: ['large'], description: 'Druk wielkoformatowy: banery, folie, naklejki, materiały promocyjne, odzież' },
  // https://www.radruk.pl/
  { name: 'Radruk', city: 'Stryków', voivodeship: 'łódzkie', address: 'ul. Piłsudskiego 44, 95-010 Stryków', phone: '+48 609 829 613', email: 'biuro@radruk.pl', website: 'https://www.radruk.pl', types: ['packaging'], description: 'Druk dużych nakładów: opakowania, materiały reklamowe, poligrafia biurowa' },
  // https://druk24h.com/
  { name: 'Druk24h', city: 'Tomaszów Mazowiecki', voivodeship: 'łódzkie', address: 'ul. Smugowa 6a, 97-200 Tomaszów Mazowiecki', phone: '+48 691 359 940', email: 'tomaszow@druk24h.com', website: 'https://druk24h.com', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, kopiowanie, prace wykończeniowe' },
  // https://fleksograf.pl/
  { name: 'Fleksograf', city: 'Tomaszów Mazowiecki', voivodeship: 'łódzkie', address: 'ul. Skłodowskiej 18A, 97-200 Tomaszów Mazowiecki', phone: '+48 44 724 74 21', email: 'kontakt@fleksograf.pl', website: 'https://fleksograf.pl', types: ['labels'], description: 'Druk fleksograficzny etykiet samoprzylepnych, taśmy i drukarki etykiet' },
  // https://kumart.pl/
  { name: 'KumArt', city: 'Tomaszów Mazowiecki', voivodeship: 'łódzkie', address: 'ul. Warszawska 123, 97-200 Tomaszów Mazowiecki', phone: '+48 44 723 75 55', email: 'biuro@kumart.pl', website: 'https://kumart.pl', types: ['large'], description: 'Druk wielkoformatowy: naklejki, banery, flagi, tablice, frezowanie CNC' },
  // https://www.wielkareklama.eu/
  { name: 'Wielka Reklama', city: 'Wieluń', voivodeship: 'łódzkie', address: 'ul. Popiełuszki 13, 98-300 Wieluń', phone: '+48 455 455 460', email: 'kontakt@wielkareklama.eu', website: 'https://www.wielkareklama.eu', types: ['digital', 'large', 'labels', 'online'], description: 'Druk wielkoformatowy, banery, kasetony LED, litery 3D, oznakowanie, materiały POS' },
  // https://tresdruk.pl/
  { name: 'Tresdruk', city: 'Zduńska Wola', voivodeship: 'łódzkie', address: 'ul. Dąbrowskiego 44, 98-200 Zduńska Wola', phone: '+48 43 823 37 78', email: 'biuro@tresdruk.pl', website: 'https://tresdruk.pl', types: ['offset', 'digital', 'packaging'], description: 'Druk offsetowy i cyfrowy, opakowania, druki akcydensowe' },
  // https://www.devspace.pl/
  { name: 'Drukarnia DevSpace', city: 'Zgierz', voivodeship: 'łódzkie', address: 'ul. Tadeusza Kościuszki 14, 95-100 Zgierz', phone: null, email: 'kontakt@devspace.pl', website: 'https://www.devspace.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, usługi marketingowe' },
  // https://www.niko.com.pl/
  { name: 'NIKO', city: 'Zgierz', voivodeship: 'łódzkie', address: 'ul. Dygasińskiego 21, 95-100 Zgierz', phone: '+48 880 283 499', email: 'biuro@niko.com.pl', website: 'https://www.niko.com.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, poligrafia i materiały reklamowe' },
  // https://www.calytendruk.pl/
  { name: 'Cały Ten Druk', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Piekarska 9, 91-314 Łódź', phone: '+48 601 815 657', email: 'handlowy@calytendruk.pl', website: 'https://www.calytendruk.pl', types: ['offset', 'packaging'], description: 'Torby papierowe z nadrukiem, opakowania i pudełka kartonowe' },
  // https://www.arsa.net.pl/kontakt.html
  { name: 'Drukarnia ARSA', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Pojezierska 90, 91-341 Łódź', phone: '+48 42 633 02 52', email: 'arsa@arsa.net.pl', website: 'https://www.arsa.net.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: ulotki, plakaty, katalogi, książki, banery' },
  // https://www.azymut.pl/drukarnia/
  { name: 'Drukarnia Azymut', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Senatorska 31, 93-192 Łódź', phone: '+48 42 680 44 93', email: 'drukarnia@azymut.pl', website: 'https://www.azymut.pl/drukarnia', types: ['digital', 'books'], description: 'Druk cyfrowy książek i podręczników, nakłady do kilku tysięcy egzemplarzy' },
  // https://drukarniacuk.pl/
  { name: 'Drukarnia CUK', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Wydawnicza 1/3, 92-333 Łódź', phone: '+48 510 185 201', email: null, website: 'https://drukarniacuk.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy niskonakładowy, offsetowy wysokonakładowy i wielkoformatowy reklamowy' },
  // https://www.polistar.com.pl/
  { name: 'Drukarnia Polistar', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Ustronna 25, 93-350 Łódź', phone: null, email: 'biuro@polistar.pl', website: 'https://www.polistar.com.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: opakowania, etykiety, metki, ulotki farmaceutyczne' },
  // https://www.studiotc.pl/
  { name: 'Drukarnia Studio TC', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Wólczańska 247, 93-005 Łódź', phone: '+48 609 202 080', email: 'stcdruk@gmail.com', website: 'https://www.studiotc.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy i cyfrowy: banery reklamowe, reklama zewnętrzna' },
  // https://tomdruk.pl/
  { name: 'Drukarnia Tom-Druk', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Elektronowa 1a, 94-103 Łódź', phone: '+48 42 652 18 44', email: 'drukarnia@tomdruk.pl', website: 'https://tomdruk.pl', types: ['labels'], description: 'Drukarnia fleksograficzna: etykiety samoprzylepne na roli' },
  // https://druk.lodz.pl/
  { name: 'Finger Print', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. 28 Pułku Strzelców Kaniowskich 56, 90-559 Łódź', phone: '+48 609 400 919', email: 'biuro@fingerprint.pl', website: 'https://druk.lodz.pl', types: ['offset', 'packaging'], description: 'Drukarnia offsetowa i sitodruk; druk na folii PVC i PET, opakowania' },
  // https://formatdruk.eu/
  { name: 'Format Druk', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Wersalska 47/75, 91-212 Łódź', phone: '+48 42 252 94 18', email: 'biuro@formatdruk.eu', website: 'https://formatdruk.eu', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy rolowy i arkuszowy, wielkoformatowy, etykiety samoprzylepne, karty plastikowe' },
  // https://grupaoficyna.eu/kontakt/
  { name: 'Grupa Oficyna', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Przędzalniana 99, 93-114 Łódź', phone: '+48 42 684 38 73', email: 'info@grupaoficyna.eu', website: 'https://grupaoficyna.eu', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy; także znakowanie i usługi reklamowe' },
  // https://www.inexdruk.pl/
  { name: 'INEX Drukarnia', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Lodowa 108, 93-232 Łódź', phone: '+48 42 654 88 40', email: 'inex@inexdruk.pl', website: 'https://www.inexdruk.pl', types: ['offset', 'packaging'], description: 'Druk offsetowy opakowań, ulotki medyczne, sztancowanie, opakowania z Brajlem' },
  // https://www.media-press.com.pl/
  { name: 'Media Press', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Wróblewskiego 19A, 93-578 Łódź', phone: '+48 42 682 60 25', email: 'biuro@media-press.com.pl', website: 'https://www.media-press.com.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, ulotki, plakaty, katalogi, banery, roll-upy' },
  // https://printdesign.pl/
  { name: 'PrintDesign', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Brukowa 26, 91-341 Łódź', phone: '+48 42 640 59 09', email: 'biuro@printdesign.pl', website: 'https://printdesign.pl', types: ['large'], description: 'Agencja reklamowa: druk wielkoformatowy i materiały reklamowe' },
  // https://printexpress.com.pl/
  { name: 'PrintExPress', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Piotrkowska 290, 93-004 Łódź', phone: '+48 507 352 911', email: 'biuro@printexpress.com.pl', website: 'https://printexpress.com.pl', types: ['offset', 'large'], description: 'Druk offsetowy i wielkoformatowy: ulotki, wizytówki, plakaty, kalendarze, teczki' },
  // https://promedia.pl/
  { name: 'Promedia', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Gdańska 91, 90-613 Łódź', phone: '+48 42 636 48 28', email: 'info@promedia.pl', website: 'https://promedia.pl', types: ['offset', 'digital', 'packaging'], description: 'Tłoczenie i kopiowanie płyt CD/DVD, opakowania, kartki świąteczne, druk reklamowy' },
  // https://rzreklamy.pl/
  { name: 'RZ Reklamy', city: 'Łódź', voivodeship: 'łódzkie', address: null, phone: '+48 888 780 844', email: 'biuro@rzreklamy.pl', website: 'https://rzreklamy.pl', types: ['large', 'online'], description: 'Ulotki, wizytówki, banery, rollupy, kubki z nadrukiem, kalendarze' },
  // https://www.naklejki-lodz.pl/
  { name: 'S-KOM', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Kolumny 621, 93-649 Łódź', phone: '+48 512 101 997', email: 'info@s-kom.pl', website: 'https://www.naklejki-lodz.pl', types: ['large'], description: 'Druk wielkoformatowy: banery, naklejki, folie samoprzylepne, fototapety, plakaty' },
  // https://studiokolor.net.pl/
  { name: 'Studio Kolor', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Wróblewskiego 19A lok. 2, 93-578 Łódź', phone: '+48 42 682 60 52', email: 'biuro@studiokolor.net.pl', website: 'https://studiokolor.net.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy, wydruki, naklejki, projekty graficzne, identyfikacja wizualna' },
  // https://tomtexpro.pl/
  { name: 'Tomtex Pro', city: 'Łódź', voivodeship: 'łódzkie', address: 'al. Kościuszki 80/82, 90-437 Łódź', phone: '+48 691 722 434', email: 'biuro@tomtexpro.pl', website: 'https://tomtexpro.pl', types: ['offset', 'digital', 'labels'], description: 'Druk cyfrowy i offsetowy: etykiety samoprzylepne, ulotki, plakaty, kalendarze' },
  // https://wxmedia.pl/
  { name: 'WXMEDIA', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Przybyszewskiego 176/178, 93-120 Łódź', phone: '+48 43 655 00 05', email: 'sprzedaz@wxmedia.pl', website: 'https://wxmedia.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Druk wielkoformatowy, UV, cyfrowy i offsetowy, grafiki przestrzenne, produkty reklamowe' },
  // https://lodzdrukarnia.pl/
  { name: 'Łódź Drukarnia', city: 'Łódź', voivodeship: 'łódzkie', address: null, phone: null, email: 'zamowienia@lodzdrukarnia.pl', website: 'https://lodzdrukarnia.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, plakaty, banery, papier firmowy' },
  // https://drukarnia-augustana.pl/
  { name: 'Drukarnia Augustana', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'plac ks. Marcina Lutra 3, 43-300 Bielsko-Biała', phone: '+48 33 829 92 26', email: 'sekretariat@augustana.com.pl', website: 'https://drukarnia-augustana.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: książki, katalogi, kalendarze, ulotki, plakaty' },
  // https://xdruk.com.pl/
  { name: 'Drukarnia Xdruk', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'ul. Krasińskiego 5A/26, 43-300 Bielsko-Biała', phone: '+48 33 816 37 27', email: 'studioartika@interia.pl', website: 'https://xdruk.com.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: wizytówki, katalogi, opakowania, etykiety' },
  // https://ps-reklama.pl/
  { name: 'PS. Reklama', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'ul. Katowicka 80, 43-346 Bielsko-Biała', phone: '+48 33 822 80 38', email: 'biuro@ps-reklama.pl', website: 'https://ps-reklama.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy, opakowania kartonowe, standy i reklama POS, etykiety' },
  // https://timwhite.pl/
  { name: 'Timwhite', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'ul. Bazarowa 6, 43-300 Bielsko-Biała', phone: '+48 511 630 411', email: 'timwhite@timwhite.pl', website: 'https://timwhite.pl', types: ['offset', 'digital', 'packaging'], description: 'Druk cyfrowy i offsetowy: wizytówki, katalogi; odzież, długopisy i kubki z nadrukiem' },
  // https://www.creativepack.pl/
  { name: 'Creative Pack', city: 'Bieruń', voivodeship: 'śląskie', address: 'ul. Mleczna 45, 43-150 Bieruń', phone: '+48 608 849 926', email: 'biuro@creativepack.pl', website: 'https://www.creativepack.pl', types: ['packaging'], description: 'Produkcja opakowań kartonowych, w tym z nadrukiem' },
  // https://drukarnia-malina.pl/
  { name: 'Drukarnia Malina', city: 'Bieruń', voivodeship: 'śląskie', address: 'Rynek 5, 43-150 Bieruń', phone: '+48 608 620 203', email: 'kontakt@drukarnia-malina.pl', website: 'https://drukarnia-malina.pl', types: ['offset', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, materiały na targi i konferencje, reklama zewnętrzna' },
  // https://drukarniabytom.pl/
  { name: 'Drukarnia Bytom', city: 'Bytom', voivodeship: 'śląskie', address: 'ul. Mierosławskiego 5, 41-907 Bytom', phone: '+48 798 129 069', email: 'biuro@drukarniabytom.pl', website: 'https://drukarniabytom.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy i cyfrowy, reklamy świetlne, kasetony, litery 3D, oklejanie aut' },
  // https://waikiki.pl/
  { name: 'Drukarnia Waikiki', city: 'Bytom', voivodeship: 'śląskie', address: 'ul. Orzegowska 9, 41-907 Bytom', phone: '+48 791 717 112', email: 'kontakt@waikiki.pl', website: 'https://waikiki.pl', types: ['offset', 'large', 'labels', 'online'], description: 'Drukarnia internetowa B2B: wizytówki, ulotki, naklejki, folie, banery, szyldy, pieczątki' },
  // https://iconsa.pl/
  { name: 'Drukarnia Wielkoformatowa ICON', city: 'Bytom', voivodeship: 'śląskie', address: 'ul. Piekarska 109, 41-902 Bytom', phone: '+48 32 308 00 33', email: 'biuro@iconsa.pl', website: 'https://iconsa.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy: banery, kasetony, stoiska targowe, oklejanie samochodów' },
  // https://media-reklama.com.pl/
  { name: 'Drukarnia Media', city: 'Będzin', voivodeship: 'śląskie', address: 'al. Kołłątaja 73, 42-500 Będzin', phone: '+48 511 403 403', email: 'biuro@media-reklama.com.pl', website: 'https://media-reklama.com.pl', types: ['offset'], description: 'Druk ulotek, wizytówek, plakatów, teczek, folderów i katalogów, studio graficzne' },
  // https://advertdruk.pl/
  { name: 'Advert Druk', city: 'Chorzów', voivodeship: 'śląskie', address: null, phone: '+48 32 244 58 97', email: null, website: 'https://advertdruk.pl', types: ['offset', 'digital', 'large', 'books', 'labels'], description: 'Druk cyfrowy i offsetowy: ulotki, plakaty, naklejki, wizytówki, książki, teczki' },
  // https://cyfrowo.com.pl/
  { name: 'Cyfrowo.com.pl', city: 'Chorzów', voivodeship: 'śląskie', address: 'ul. Katowicka 182, 41-500 Chorzów', phone: '+48 733 182 182', email: 'biuro@cyfrowo.com.pl', website: 'https://cyfrowo.com.pl', types: ['digital', 'large', 'books', 'labels', 'online'], description: 'Druk cyfrowy: katalogi, broszury, książki, etykiety na rolce, hologramy' },
  // https://drukarniakolumb.pl/
  { name: 'Drukarnia Kolumb', city: 'Chorzów', voivodeship: 'śląskie', address: 'ul. Kaliny 7, 41-506 Chorzów', phone: '+48 32 352 17 00', email: 'on-line@drukarniakolumb.pl', website: 'https://drukarniakolumb.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy: katalogi, foldery i materiały dla firm' },
  // https://owocowadrukarnia.pl/
  { name: 'Owocowa Drukarnia', city: 'Chorzów', voivodeship: 'śląskie', address: 'ul. Górnicza 8/4, 41-506 Chorzów', phone: '+48 535 353 095', email: 'biuro@owocowadrukarnia.pl', website: 'https://owocowadrukarnia.pl', types: ['large'], description: 'Pracownia reklamowa i drukarnia: projekty, materiały reklamowe i druk dla firm' },
  // https://printbook.pl/
  { name: 'Printbook.pl', city: 'Chorzów', voivodeship: 'śląskie', address: null, phone: null, email: 'biuro@printbook.pl', website: 'https://printbook.pl', types: ['offset', 'digital', 'books'], description: 'Druk i oprawa książek od 1 egzemplarza' },
  // https://czksa.com.pl/
  { name: 'Cieszyńskie Zakłady Kartoniarskie', city: 'Cieszyn', voivodeship: 'śląskie', address: 'ul. Frysztacka 23, 43-400 Cieszyn', phone: null, email: 'czk1@czksa.com.pl', website: 'https://czksa.com.pl', types: ['packaging'], description: 'Opakowania kartonowe dla branży farmaceutycznej, kosmetycznej i spożywczej' },
  // https://arkadruk.pl/
  { name: 'Drukarnia Wydawnictwa Arka', city: 'Cieszyn', voivodeship: 'śląskie', address: 'ul. Błogocka 28, 43-400 Cieszyn', phone: '+48 33 858 20 13', email: null, website: 'https://arkadruk.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy, książki w oprawie miękkiej i twardej, introligatornia' },
  // https://empatia.cieszyn.pl/
  { name: 'Empatia Studio', city: 'Cieszyn', voivodeship: 'śląskie', address: 'ul. Majowa 10, 43-400 Cieszyn', phone: '+48 33 872 22 22', email: 'empatia@prezentacje.pl', website: 'https://empatia.cieszyn.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i offsetowy: wizytówki, kalendarze, plakaty, zaproszenia' },
  // https://offsetdrukimedia.pl/
  { name: 'Offsetdruk i Media', city: 'Cieszyn', voivodeship: 'śląskie', address: 'ul. Frysztacka 48, 43-400 Cieszyn', phone: '+48 33 857 70 90', email: 'biuro@om5.pl', website: 'https://offsetdrukimedia.pl', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: książki, opakowania, etykiety, materiały reklamowe' },
  // https://www.czechodruk.pl/
  { name: 'Czechodruk', city: 'Czechowice-Dziedzice', voivodeship: 'śląskie', address: 'ul. Piłsudskiego 8, 43-502 Czechowice-Dziedzice', phone: '+48 503 151 616', email: 'info@czechodruk.pl', website: 'https://www.czechodruk.pl', types: ['offset', 'digital', 'large'], description: 'Banery, ulotki, wizytówki, kalendarze, kubki z nadrukiem, roll-upy, plakaty' },
  // https://taniadrukarnia.co/
  { name: 'Tania Drukarnia', city: 'Czeladź', voivodeship: 'śląskie', address: null, phone: null, email: 'biuro@taniadrukarnia.co', website: 'https://taniadrukarnia.co', types: ['offset', 'digital', 'large'], description: 'Druk i reklama dla firm: wizytówki, ulotki, banery, szyldy, windery' },
  // https://druk-cyfrowy.com.pl/
  { name: 'Drukarnia Garmond', city: 'Częstochowa', voivodeship: 'śląskie', address: 'ul. Dekabrystów 33 pawilon 27, 42-200 Częstochowa', phone: '+48 34 361 59 97', email: 'kontakt@cyfrowygarmond.pl', website: 'https://druk-cyfrowy.com.pl', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy i wielkoformatowy: materiały reklamowe, kalendarze, etykiety na roli, druk UV' },
  // https://drukostacja.pl/
  { name: 'Drukostacja', city: 'Częstochowa', voivodeship: 'śląskie', address: 'ul. Bronisława Czecha, 42-200 Częstochowa', phone: '+48 790 545 785', email: 'info@drukostacja.pl', website: 'https://drukostacja.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia i pracownia reklamy: wydruki, reklamy podświetlane, szyldy, oklejanie aut' },
  // https://www.studiopropaganda.pl/
  { name: 'Studio Propaganda', city: 'Częstochowa', voivodeship: 'śląskie', address: 'ul. H. Poświatowskiej 3G, 42-200 Częstochowa', phone: '+48 34 322 47 00', email: 'biuro@studiopropaganda.pl', website: 'https://www.studiopropaganda.pl', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy, offsetowy i cyfrowy: banery, ulotki, wizytówki, reklama zewnętrzna' },
  // https://ulotki-czestochowa.pl/
  { name: 'Ulotki Częstochowa', city: 'Częstochowa', voivodeship: 'śląskie', address: null, phone: '+48 34 343 02 11', email: 'ulotki@ulotki-czestochowa.pl', website: 'https://ulotki-czestochowa.pl', types: ['offset', 'digital'], description: 'Druk ulotek cyfrowy i offsetowy od 50 sztuk, projektowanie ulotek' },
  // https://www.viperprint.pl/
  { name: 'ViperPrint', city: 'Częstochowa', voivodeship: 'śląskie', address: 'ul. Rejtana 33A, 42-202 Częstochowa', phone: '+48 34 344 44 44', email: null, website: 'https://www.viperprint.pl', types: ['offset', 'digital', 'large', 'packaging', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, kalendarze, plakaty, katalogi, banery, teczki' },
  // https://cyfrodruk.com.pl/
  { name: 'Cyfrodruk', city: 'Gliwice', voivodeship: 'śląskie', address: null, phone: '+48 32 272 71 98', email: 'drukarnia@cyfrodruk.com.pl', website: 'https://cyfrodruk.com.pl', types: ['offset', 'digital'], description: 'Druk cyfrowy i offsetowy, oprawa dokumentów i książek, skanowanie, ksero' },
  // https://grafis.gliwice.pl/
  { name: 'Drukarnia Grafis', city: 'Gliwice', voivodeship: 'śląskie', address: null, phone: '+48 501 013 026', email: 'grafis@grafis.gliwice.pl', website: 'https://grafis.gliwice.pl', types: ['digital', 'large'], description: 'Druk cyfrowy: wizytówki, ulotki, plakaty, banery' },
  // https://epigraf.com.pl/
  { name: 'Epigraf', city: 'Gliwice', voivodeship: 'śląskie', address: 'ul. Bernardyńska 19, 44-100 Gliwice', phone: '+48 32 279 08 56', email: 'epigraf@epigraf.com.pl', website: 'https://epigraf.com.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy, studio DTP' },
  // https://printnet.co/
  { name: 'Printnet', city: 'Gliwice', voivodeship: 'śląskie', address: 'ul. Częstochowska 7, 44-100 Gliwice', phone: '+48 32 230 84 24', email: 'druk@dd.com.pl', website: 'https://printnet.co', types: ['offset', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, kalendarze, druk wielkoformatowy, neony LED' },
  // https://e-druk.pl/
  { name: 'e-druk.pl', city: 'Gliwice', voivodeship: 'śląskie', address: null, phone: '+48 739 000 433', email: null, website: 'https://e-druk.pl', types: ['digital', 'large', 'packaging'], description: 'Druk cyfrowy, UV i wielkoformatowy, poligrafia, plakaty, naklejki, tapety' },
  // https://evja.pl/
  { name: 'EVJA', city: 'Hecznarowice', voivodeship: 'śląskie', address: 'ul. Jana Pawła II 92, 43-330 Hecznarowice', phone: null, email: 'zamowienia@evja.pl', website: 'https://evja.pl', types: ['offset'], description: 'Druk offsetowy: kalendarze, plakaty, druk B1, lakierowanie UV, naświetlanie CTP' },
  // https://nueko.com/
  { name: 'NUEKO', city: 'Imielin', voivodeship: 'śląskie', address: 'ul. Łąkowa 10, 41-407 Imielin', phone: '+48 516 530 544', email: 'contact@nueko.com', website: 'https://nueko.com', types: ['large', 'labels'], description: 'Druk etykiet i banerów, agencja reklamowa: strony www, marketing internetowy' },
  // https://drukarniajastrzebie.pl/
  { name: 'Drukarnia Jastrzębie', city: 'Jastrzębie-Zdrój', voivodeship: 'śląskie', address: 'ul. Marusarzówny 23, 44-330 Jastrzębie-Zdrój', phone: '+48 570 177 300', email: 'kontakt@drukarniajastrzebie.pl', website: 'https://drukarniajastrzebie.pl', types: ['large'], description: 'Drukarnia wysyłkowa: wizytówki, ulotki, plakaty, katalogi, druk gazetowy, banery, roll-upy' },
  // https://skriptus.pl/
  { name: 'Skriptus', city: 'Jastrzębie-Zdrój', voivodeship: 'śląskie', address: 'ul. Cieszyńska 7, 44-335 Jastrzębie-Zdrój', phone: '+48 500 307 523', email: 'reklama@skriptus.pl', website: 'https://skriptus.pl', types: ['offset', 'digital', 'large'], description: 'Reklama i poligrafia, druk wielkoformatowy, stemple, gadżety reklamowe' },
  // https://2design.com.pl/
  { name: '2Design', city: 'Jaworzno', voivodeship: 'śląskie', address: 'ul. Chopina 94, 43-600 Jaworzno', phone: '+48 32 204 87 71', email: 'kontakt@2design.com.pl', website: 'https://2design.com.pl', types: ['offset', 'digital', 'online'], description: 'Druk offsetowy i cyfrowy: druki reklamowe, kalendarze, gadżety; studio graficzne' },
  // https://drukapla.pl/
  { name: 'Apla Drukarnia & Reklama', city: 'Jaworzno', voivodeship: 'śląskie', address: null, phone: '+48 781 348 882', email: 'biuro@drukapla.pl', website: 'https://drukapla.pl', types: ['large'], description: 'Wizytówki, banery, szyldy, kasetony, litery 3D, oklejanie pojazdów' },
  // https://www.drukduet.pl/
  { name: 'Druk-Duet', city: 'Jaworzno', voivodeship: 'śląskie', address: 'ul. Jagiellońska 54, 43-600 Jaworzno', phone: '+48 577 767 796', email: 'drukarnia@drukduet.pl', website: 'https://www.drukduet.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels', 'online'], description: 'Drukarnia internetowa: druk offsetowy i cyfrowy, opakowania, etykiety' },
  // https://www.copycabana.pl/
  { name: 'CopyCabana', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Bankowa 11, 40-007 Katowice', phone: '+48 502 293 849', email: 'biuro@copycabana.pl', website: 'https://www.copycabana.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy i cyfrowy, plakaty, roll-upy, banery, wizytówki, ksero' },
  // https://www.digres.pl/
  { name: 'Digres', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Armii Krajowej 44, 40-698 Katowice', phone: '+48 666 146 333', email: 'drukarnia@digres.pl', website: 'https://www.digres.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Druk wielkoformatowy, naklejki i materiały reklamowe, drukarnia internetowa' },
  // https://adatto.com.pl/
  { name: 'Drukarnia Adatto', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Klimczoka 4, 40-857 Katowice', phone: '+48 792 909 869', email: 'biuro@adatto.com.pl', website: 'https://adatto.com.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Druk cyfrowy, wielkoformatowy, UV i offsetowy, produkcja i montaż reklam' },
  // https://drukarnia.info/
  { name: 'Drukarnia Fiolet', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Józefowska 76, 40-145 Katowice', phone: '+48 32 745 31 44', email: 'druk@fiolet.pl', website: 'https://drukarnia.info', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: plakaty, katalogi, ulotki, kalendarze, etykiety' },
  // https://www.macgraf.pl/
  { name: 'Drukarnia MACGRAF', city: 'Katowice', voivodeship: 'śląskie', address: null, phone: null, email: 'biuro@macgraf.pl', website: 'https://www.macgraf.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy, tampodruk, sitodruk, studio graficzne' },
  // https://www.drukarniawydruk.pl/
  { name: 'Drukarnia Wydruk', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. T. Boya-Żeleńskiego, 40-750 Katowice', phone: '+48 32 206 62 56', email: null, website: 'https://www.drukarniawydruk.pl', types: ['large', 'packaging'], description: 'Ulotki, wizytówki, katalogi, plakaty, kalendarze, opakowania, druk wielkoformatowy' },
  // https://graphic.pl/
  { name: 'Graphic', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Bocheńskiego 94, 40-816 Katowice', phone: '+48 32 254 97 73', email: 'graphic@graphic.pl', website: 'https://graphic.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy i cyfrowy, kasetony, litery świetlne, oklejanie samochodów' },
  // https://www.silesiaprint.pl/
  { name: 'Silesia Print', city: 'Katowice', voivodeship: 'śląskie', address: 'al. Roździeńskiego 188, 40-203 Katowice', phone: '+48 32 601 21 81', email: 'biuro@silesiaprint.pl', website: 'https://www.silesiaprint.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy, naklejki, reklama zewnętrzna z montażem' },
  // https://www.skankolor.pl/read/kontakt
  { name: 'Skankolor', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Gliwicka 272-274, 40-862 Katowice', phone: '+48 32 201 16 44', email: 'skankolor@skankolor.pl', website: 'https://www.skankolor.pl', types: ['digital', 'large', 'books'], description: 'Druk cyfrowy arkuszowy i wielkoformatowy: ulotki, foldery, plakaty, naklejki, książki' },
  // https://totudrukarnia.pl/
  { name: 'TOTU Drukarnia', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Pokoju 17/A3, 40-859 Katowice', phone: '+48 510 983 841', email: 'kontakt@totudrukarnia.pl', website: 'https://totudrukarnia.pl', types: ['digital', 'large', 'labels'], description: 'Druk wielkoformatowy: banery, folie, naklejki, tapety, etykiety na rolce' },
  // https://www.reklamalubliniec.pl/
  { name: 'Reklama Lubliniec', city: 'Lubliniec', voivodeship: 'śląskie', address: 'ul. Piaskowa 31, 42-700 Lubliniec', phone: '+48 34 353 10 70', email: 'info@reklamalubliniec.pl', website: 'https://www.reklamalubliniec.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, plakaty, banery, szyldy; druk offsetowy' },
  // https://www.aaprint.pl/
  { name: 'AA Print', city: 'Mikołów', voivodeship: 'śląskie', address: 'ul. Poprzeczna 44, 43-190 Mikołów', phone: '+48 501 686 245', email: 'drukarnia@aaprint.com.pl', website: 'https://www.aaprint.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, usługi introligatorskie i graficzne' },
  // https://drukarniaraster.pl/start
  { name: 'Drukarnia Raster', city: 'Mikołów', voivodeship: 'śląskie', address: 'ul. Łączna 77, 43-195 Mikołów', phone: '+48 791 016 400', email: 'info@drukarniaraster.pl', website: 'https://drukarniaraster.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, lateksowy i offsetowy, sitodruk, tampodruk, druk DTF' },
  // https://www.vipprint.pl/maintenance
  { name: 'VipPrint', city: 'Myszków', voivodeship: 'śląskie', address: 'ul. Wyszyńskiego 3, 42-300 Myszków', phone: '+48 509 429 429', email: 'vipprint.pl@gmail.com', website: 'https://www.vipprint.pl', types: ['digital'], description: 'Druk cyfrowy, szyldy, oklejanie pojazdów i witryn, zdjęcia do dokumentów' },
  // https://www.b1.com.pl/
  { name: 'Drukarnia B1', city: 'Mysłowice', voivodeship: 'śląskie', address: null, phone: '+48 32 307 44 88', email: 'biuro@b1.com.pl', website: 'https://www.b1.com.pl', types: ['offset', 'digital', 'online'], description: 'Druk offsetowy i cyfrowy do formatu B1: ulotki, plakaty, wizytówki, papier firmowy' },
  // https://cmykreklama.pl/
  { name: 'Cmyk', city: 'Radlin', voivodeship: 'śląskie', address: 'ul. Odległa 121, 44-310 Radlin', phone: '+48 510 998 725', email: 'biuro@cmykreklama.pl', website: 'https://cmykreklama.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, kasetony, litery świetlne, szyldy, odzież reklamowa' },
  // https://alva1.pl/
  { name: 'Alva 1', city: 'Ruda Śląska', voivodeship: 'śląskie', address: 'ul. 1-go Maja 276, 41-710 Ruda Śląska', phone: '+48 32 342 21 80', email: 'biuro@alva1.pl', website: 'https://alva1.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, banery, billboardy, litery 3D, grawerowanie' },
  // https://infopakt.pl/
  { name: 'Drukarnia Infopakt', city: 'Rybnik', voivodeship: 'śląskie', address: 'ul. Sygnały 62, 44-251 Rybnik', phone: '+48 32 423 85 90', email: 'biuro@infopakt.pl', website: 'https://infopakt.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy, gadżety reklamowe' },
  // https://webdruk.com.pl/
  { name: 'WebDruk', city: 'Siemianowice Śląskie', voivodeship: 'śląskie', address: 'ul. Olimpijska 11, 41-100 Siemianowice Śląskie', phone: '+48 506 482 091', email: 'biuro@webdruk.eu', website: 'https://webdruk.com.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy: wizytówki, ulotki, kalendarze, plakaty, zaproszenia, metki, ksero' },
  // https://drukarnia-sosnowiec.pl/
  { name: 'Drukarnia Sosnowiec', city: 'Sosnowiec', voivodeship: 'śląskie', address: 'ul. Sienkiewicza 7, 41-200 Sosnowiec', phone: null, email: 'biuro@drukarnia-sosnowiec.pl', website: 'https://drukarnia-sosnowiec.pl', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy (lateksowy), cyfrowy i offsetowy: banery, backlighty, druki firmowe' },
  // https://www.drukowalnia.pl/
  { name: 'Drukowalnia', city: 'Sosnowiec', voivodeship: 'śląskie', address: 'ul. Kukułek 41, 41-200 Sosnowiec', phone: '+48 32 790 52 51', email: 'info@drukowalnia.pl', website: 'https://www.drukowalnia.pl', types: ['offset', 'digital', 'online'], description: 'Drukarnia internetowa: ulotki, wizytówki, katalogi, plakaty, notesy' },
  // https://lemongrass.pl/
  { name: 'Lemongrass Studio', city: 'Sosnowiec', voivodeship: 'śląskie', address: 'ul. Dekerta 6, 41-200 Sosnowiec', phone: '+48 508 361 965', email: 'kontakt@lemongrass.pl', website: 'https://lemongrass.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, kalendarze, nadruki na odzieży, gadżety reklamowe' },
  // https://drukpoltg.pl/
  { name: 'Drukarnia Drukpol', city: 'Tarnowskie Góry', voivodeship: 'śląskie', address: null, phone: '+48 32 285 40 35', email: 'drukpol@drukpoltg.pl', website: 'https://drukpoltg.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy, usługi introligatorskie, prepress' },
  // https://selekt.pl/
  { name: 'Selekt', city: 'Tarnowskie Góry', voivodeship: 'śląskie', address: 'ul. Towarowa 22, 42-600 Tarnowskie Góry', phone: '+48 32 450 08 10', email: null, website: 'https://selekt.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, druk UV, oklejanie samochodów' },
  // https://rodo.tychy.pl/
  { name: 'Drukarnia RoDo', city: 'Tychy', voivodeship: 'śląskie', address: 'ul. Różana 4a, 43-100 Tychy', phone: '+48 32 326 27 80', email: 'biuro@drukarniarodo.pl', website: 'https://rodo.tychy.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Sitodruk i tampodruk na tekstyliach, papierze, plastiku i metalu, druk cyfrowy' },
  // https://piga.pl/
  { name: 'Piga.pl', city: 'Tychy', voivodeship: 'śląskie', address: 'ul. Mysłowicka 1, 43-100 Tychy', phone: '+48 32 700 37 07', email: 'piga@piga.pl', website: 'https://piga.pl', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, kalendarze, katalogi, druk wielkoformatowy' },
  // https://wildruk.eu/
  { name: 'Wil-Druk', city: 'Tychy', voivodeship: 'śląskie', address: 'ul. Sienkiewicza 17, 43-100 Tychy', phone: '+48 32 227 32 60', email: 'biuro.wildruk@gmail.com', website: 'https://wildruk.eu', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: wizytówki, ulotki, katalogi, teczki, banery' },
  // https://dsprint.pl/
  { name: 'DSprint', city: 'Wodzisław Śląski', voivodeship: 'śląskie', address: 'os. 1 Maja 16S, 44-304 Wodzisław Śląski', phone: '+48 733 955 638', email: 'print@dsprint.pl', website: 'https://dsprint.pl', types: ['large'], description: 'Druk na tkaninach: sublimacja metrażowa, kalandrowanie, druk DTF i UV' },
  // https://drukzabrze.pl/
  { name: 'Carent', city: 'Zabrze', voivodeship: 'śląskie', address: 'plac Dworcowy 8, 41-800 Zabrze', phone: '+48 32 275 31 47', email: 'carent@drukzabrze.pl', website: 'https://drukzabrze.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy, wielkoformatowy i UV: wizytówki, papier firmowy, teczki' },
  // https://drukarnia-danpol.pl/
  { name: 'Drukarnia DANPOL', city: 'Zabrze', voivodeship: 'śląskie', address: 'ul. Adama Asnyka 12, 41-806 Zabrze', phone: '+48 32 238 80 03', email: null, website: 'https://drukarnia-danpol.pl', types: ['offset', 'digital', 'books', 'online'], description: 'Druk książek offsetowy i cyfrowy, oprawa, foliowanie, introligatornia' },
  // https://amon.pl/
  { name: 'Amon', city: 'Zawiercie', voivodeship: 'śląskie', address: 'ul. Bohaterów Westerplatte 33, 42-400 Zawiercie', phone: '+48 32 670 01 09', email: 'poligrafia@amon.pl', website: 'https://amon.pl', types: ['digital', 'online'], description: 'Druk cyfrowy, introligatorstwo, grawerowanie i pieczątki, sklep internetowy' },
  // https://axon-sc.pl/
  { name: 'Drukarnia Axon', city: 'Zawiercie', voivodeship: 'śląskie', address: 'ul. J. I. Kraszewskiego, 42-400 Zawiercie', phone: '+48 32 672 29 84', email: null, website: 'https://axon-sc.pl', types: ['offset', 'digital', 'books'], description: 'Druk cyfrowy i offsetowy, introligatornia, oprawa książek, sztancowanie, foliowanie' },
  // https://drukarniazawiercie.pl/
  { name: 'Drukarnia Józef Drukarz', city: 'Zawiercie', voivodeship: 'śląskie', address: 'ul. Blanowska 151, 42-400 Zawiercie', phone: '+48 881 769 738', email: 'reklama@drukarniazawiercie.pl', website: 'https://drukarniazawiercie.pl', types: ['large', 'labels'], description: 'Druk wielkoformatowy, naklejki i etykiety, oznakowanie, systemy wystawiennicze' },
  // https://onlinedruk.eu/
  { name: 'Drukarnia Marken', city: 'Zawiercie', voivodeship: 'śląskie', address: 'ul. Blanowska 23, 42-400 Zawiercie', phone: '+48 605 365 567', email: 'biuro@onlinedruk.eu', website: 'https://onlinedruk.eu', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy i wielkoformatowy: banery, ulotki, plakaty, naklejki, kalendarze' },
  // https://www.szyld.com.pl/
  { name: 'Szyld.com.pl', city: 'Zawiercie', voivodeship: 'śląskie', address: 'ul. Porębska 40, 42-400 Zawiercie', phone: '+48 32 670 89 06', email: 'szyld@szyld.com.pl', website: 'https://www.szyld.com.pl', types: ['large'], description: 'Druk wielkoformatowy, banery, tablice, ulotki, plakaty, grafika samochodowa' },
  // https://makar-print.pl/kontakt/
  { name: 'Makar Print', city: 'Bobrza', voivodeship: 'świętokrzyskie', address: 'ul. Staszica 22, Bobrza, 26-085 Miedziana Góra', phone: '+48 41 317 01 37', email: 'biuro@makar-print.pl', website: 'https://makar-print.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: katalogi, kalendarze, banery, roll-upy' },
  // https://duet.kielce.com.pl/kontakt/
  { name: 'Drukarnia DUET', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Górna 11A, 25-415 Kielce', phone: '+48 41 344 42 68', email: 'info@duet.kielce.com.pl', website: 'https://duet.kielce.com.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: katalogi, ulotki, kalendarze, książki, czasopisma' },
  // https://drukarnia.kielce.pl/pl
  { name: 'Drukarnia im. Adama Półtawskiego', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Krakowska 62, 25-701 Kielce', phone: '+48 41 349 50 23', email: null, website: 'https://drukarnia.kielce.pl', types: ['books'], description: 'Druk książek: oprawa miękka, twarda, zeszytowa, spiralna, board book, uszlachetnienia' },
  // https://www.pisawp.com.pl/
  { name: 'Drukarnia PiS', city: 'Skarżysko-Kamienna', voivodeship: 'świętokrzyskie', address: 'ul. Paryska 73, 26-110 Skarżysko-Kamienna', phone: '+48 41 252 84 40', email: 'pisawp@pisawp.com.pl', website: 'https://www.pisawp.com.pl', types: ['offset', 'digital', 'books', 'labels'], description: 'Druk offsetowy i cyfrowy, krótkie serie, książki, etykiety' },
  // https://www.pressprint.pl/
  { name: 'PressPrint', city: 'Włoszczowa', voivodeship: 'świętokrzyskie', address: 'ul. Partyzantów 107, 29-100 Włoszczowa', phone: null, email: 'biuro@pressprint.pl', website: 'https://www.pressprint.pl', types: ['large', 'labels'], description: 'Druk ulotek, wizytówek, plakatów, katalogów, etykiet oraz banerów i folii PCV' },
];
