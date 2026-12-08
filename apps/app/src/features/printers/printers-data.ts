/** Baza drukarni. Dane kontaktowe odczytane z oficjalnych stron firm (strona źródłowa w komentarzu nad wpisem). Plik generowany – nie edytuj ręcznie pojedynczych pól bez sprawdzenia u źródła. */
import type { Printer } from './printers-types';

export const PRINTERS_UPDATED = 'grudzień 2026';

export const PRINTERS: Printer[] = [
  // https://www.edytor-studio.pl/
  { name: 'Drukarnia Edytor Studio', city: 'Dzierżoniów', voivodeship: 'dolnośląskie', address: 'ul. Strefowa 15, 58-200 Dzierżoniów', phone: '+48 74 645 69 70', email: 'biuro@edytor-studio.pl', website: 'https://www.edytor-studio.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy, opakowania, etykiety, banery; drukarnia i wydawnictwo' },
  // https://gumiz.pl/
  { name: 'Gumiz', city: 'Dzierżoniów', voivodeship: 'dolnośląskie', address: 'ul. Tadeusza Kościuszki 1, 58-200 Dzierżoniów', phone: '+48 606 265 829', email: 'biuro@gumiz.pl', website: 'https://gumiz.pl', types: ['large', 'labels'], description: 'Naklejki, etykiety w rolkach, tabliczki znamionowe, druk wielkoformatowy' },
  // https://druk-ar.pl/
  { name: 'DRUK-AR', city: 'Głogów', voivodeship: 'dolnośląskie', address: 'ul. Ułanów Polskich 2, 67-200 Głogów', phone: '+48 76 834 19 88', email: 'glogow@druk-ar.pl', website: 'https://druk-ar.pl', types: ['offset', 'large', 'books'], description: 'Druk offsetowy: książki, ulotki, katalogi, gazety, plakaty; druk solwentowy, kalendarze' },
  // https://toppoligrafia.pl/
  { name: 'Top Poligrafia', city: 'Głogów', voivodeship: 'dolnośląskie', address: 'ul. Przemysłowa 3, 67-200 Głogów', phone: '+48 76 834 00 01', email: null, website: 'https://toppoligrafia.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy: banery, siatki mesh, naklejki, tablice; reklama przestrzenna' },
  // https://www.artmusic.com.pl/
  { name: 'Art Music', city: 'Jelenia Góra', voivodeship: 'dolnośląskie', address: 'ul. Karola Miarki 58, 58-500 Jelenia Góra', phone: '+48 605 107 328', email: 'firma@artmusic.com.pl', website: 'https://www.artmusic.com.pl', types: ['digital', 'packaging'], description: 'Druk cyfrowy: ulotki, wizytówki, kalendarze, opakowania; tłoczenie płyt CD, DVD i winyli' },
  // https://drukarniajeleniagora.pl/
  { name: 'Drukarnia Jelenia Góra', city: 'Jelenia Góra', voivodeship: 'dolnośląskie', address: null, phone: '+48 75 754 34 44', email: null, website: 'https://drukarniajeleniagora.pl', types: ['large', 'online'], description: 'Naklejki, wizytówki, ulotki, plakaty, banery, tablice, roll-upy i pieczątki' },
  // https://geodruk.pl/
  { name: 'GeoDRUK', city: 'Jelenia Góra', voivodeship: 'dolnośląskie', address: 'al. Wojska Polskiego 8/2, 58-500 Jelenia Góra', phone: '+48 695 331 772', email: 'poczta@geodruk.pl', website: 'https://geodruk.pl', types: ['large'], description: 'Druk techniczny CAD, plotowanie, ksero, skanowanie map, oprawa' },
  // https://polex.info/
  { name: 'Polex', city: 'Jelenia Góra', voivodeship: 'dolnośląskie', address: null, phone: '+48 75 610 63 66', email: null, website: 'https://polex.info', types: ['large', 'labels', 'online'], description: 'Druk wielkoformatowy: banery, tablice, naklejki, plakaty oraz wizytówki i ulotki' },
  // https://intro-graf.pl/
  { name: 'Intro-Graf', city: 'Komorniki', voivodeship: 'dolnośląskie', address: 'ul. Okrężna 3, 55-300 Komorniki', phone: '+48 663 765 045', email: 'biuro.intrograf@gmail.com', website: 'https://intro-graf.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, ulotki, plakaty; oklejanie pojazdów' },
  // https://drukigrezof.pl/
  { name: 'Drukarnia Grezof', city: 'Legnica', voivodeship: 'dolnośląskie', address: 'ul. Generała Władysława Andersa 23A, 59-220 Legnica', phone: '+48 76 722 39 69', email: 'grezof@drukigrezof.pl', website: 'https://drukigrezof.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy, druki akcydensowe, druk recept, ksero' },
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
  // https://btdrukarnia.pl/
  { name: 'BT Drukarnia', city: 'Wałbrzych', voivodeship: 'dolnośląskie', address: 'ul. Przebieg 5a, 58-300 Wałbrzych', phone: '+48 603 684 582', email: 'btdrukarnia@gmail.com', website: 'https://btdrukarnia.pl', types: ['offset'], description: 'Druki gotowe dla urzędów, ośrodków pomocy społecznej, szpitali i przychodni' },
  // https://bimart.eu/
  { name: 'Bimart', city: 'Wałbrzych', voivodeship: 'dolnośląskie', address: 'ul. Dąbrowskiego 9A, 58-304 Wałbrzych', phone: '+48 74 842 51 19', email: 'drukarnia@bimart.eu', website: 'https://bimart.eu', types: ['offset', 'packaging', 'labels'], description: 'Druk offsetowy UV: opakowania kartonowe, tuby tekturowe, katalogi, etykiety' },
  // https://www.topdruk.walbrzych.pl/
  { name: 'Drukarnia Top-Druk', city: 'Wałbrzych', voivodeship: 'dolnośląskie', address: 'ul. Broniewskiego 2a, 58-309 Wałbrzych', phone: '+48 535 267 365', email: 'topdruk@topdruk.walbrzych.pl', website: 'https://www.topdruk.walbrzych.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy materiałów reklamowych' },
  // https://mpixel.pl/
  { name: 'Drukarnia MPixel', city: 'Wrocisławice', voivodeship: 'dolnośląskie', address: 'Wrocisławice 50, 55-300 Wrocisławice', phone: '+48 690 466 250', email: 'biuro@mpixel.pl', website: 'https://mpixel.pl', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk ulotek, wizytówek, plakatów, banerów, katalogów i etykiet; zamówienia online' },
  // https://argi.pl/
  { name: 'Argi', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Żegiestowska 11, 50-542 Wrocław', phone: '+48 601 912 644', email: null, website: 'https://argi.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy, studio graficzne, introligatornia' },
  // https://www.artibau.pl/
  { name: 'Artibau CDE', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Łubinowa 1/1, 52-210 Wrocław', phone: '+48 71 782 26 78', email: 'cde@artibaucde.pl', website: 'https://www.artibau.pl', types: ['digital', 'labels'], description: 'Cyfrowy druk etykiet samoprzylepnych na roli: foliowe, papierowe, peel-off' },
  // https://comex.net.pl/
  { name: 'Comex', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Graniczna 21, 54-516 Wrocław', phone: '+48 71 373 75 79', email: 'sekretariat@comex.net.pl', website: 'https://comex.net.pl', types: ['labels'], description: 'Druk etykiet samoprzylepnych na roli, etykiet booklet i RFID' },
  // https://dobradrukarnia.com.pl/
  { name: 'Dobra Drukarnia', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Wejherowska 47, 54-239 Wrocław', phone: null, email: 'sklep@dobradrukarnia.com.pl', website: 'https://dobradrukarnia.com.pl', types: ['large', 'labels', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, naklejki, etykiety, banery, roll-upy' },
  // https://drukexpress.pl/
  { name: 'DrukExpress', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Kwidzyńska 6e, 51-416 Wrocław', phone: '+48 721 191 313', email: 'biuro@drukexpress.pl', website: 'https://drukexpress.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy HP Indigo online: naklejki, ulotki, wizytówki, katalogi, teczki' },
  // https://aqrat.pl/kontakt/
  { name: 'Drukarnia AQRAT', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Gorlicka 40, 51-314 Wrocław', phone: '+48 71 781 80 88', email: 'info@aqrat.pl', website: 'https://aqrat.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Opakowania z nadrukiem, druk offsetowy i cyfrowy: katalogi, etykiety, instrukcje' },
  // https://www.drukarnia-grafit.pl/
  { name: 'Drukarnia Grafit', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Hubska 44-48, 50-502 Wrocław', phone: '+48 602 632 964', email: 'biuro@drukarnia-grafit.pl', website: 'https://www.drukarnia-grafit.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy' },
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
  // https://jot-em.pl/
  { name: 'Jot-eM', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Małoszyńska 21A, 54-014 Wrocław', phone: '+48 602 778 596', email: 'pracownia@jot-em.pl', website: 'https://jot-em.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, sitodruk, reklama zewnętrzna, gadżety' },
  // https://www.madunicorns.pl/
  { name: 'Mad Unicorns', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Pilczycka 55b, 54-150 Wrocław', phone: '+48 780 169 604', email: 'kontakt@madunicorns.pl', website: 'https://www.madunicorns.pl', types: ['digital', 'large', 'online'], description: 'Drukarnia online: druk cyfrowy i wielkoformatowy, ulotki, wizytówki, plakaty, gadżety' },
  // https://maximedia.com.pl/
  { name: 'Maxi Media', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Władysława Jagiełły 3/56, 50-201 Wrocław', phone: '+48 71 772 69 69', email: 'biuro@maximedia.com.pl', website: 'https://maximedia.com.pl', types: ['large'], description: 'Druk wielkoformatowy solwentowy i UV: banery, reklamy zewnętrzne i wewnętrzne' },
  // https://nicoart.pl/
  { name: 'NicoArt', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Zwycięska 3/101, 53-034 Wrocław', phone: '+48 535 863 459', email: 'biuro@nicoart.pl', website: 'https://nicoart.pl', types: ['large'], description: 'Druk UV i wielkoformatowy, banery, kasetony, litery przestrzenne, oklejanie witryn' },
  // https://prograf.wroc.pl/
  { name: 'Prograf', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Morelowskiego 14, 52-429 Wrocław', phone: '+48 71 758 59 79', email: 'drukarnia@prograf.wroc.pl', website: 'https://prograf.wroc.pl', types: ['offset', 'digital', 'large'], description: 'Drukarnia i reklama: druk offsetowy, cyfrowy i wielkoformatowy' },
  // https://projektdkj.pl/
  { name: 'Projekt DKJ', city: 'Wrocław', voivodeship: 'dolnośląskie', address: null, phone: null, email: 'info@projektdkj.pl', website: 'https://projektdkj.pl', types: ['offset', 'large'], description: 'Druk offsetowy i wielkoformatowy, projekty graficzne, oklejanie samochodów i witryn' },
  // https://www.reprotechnika.pl/
  { name: 'Reprotechnika Wrocław', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Marszałka Józefa Piłsudskiego 23, 50-044 Wrocław', phone: '+48 71 341 21 21', email: 'reprotechnika@reprotechnika.pl', website: 'https://www.reprotechnika.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, wielkoformatowy i offsetowy, ksero, skanowanie, laminowanie' },
  // https://superdrukowanie.pl/
  { name: 'Superdrukowanie', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Ojców Oblatów 1, 54-239 Wrocław', phone: '+48 71 722 33 07', email: 'biuro@superdrukowanie.pl', website: 'https://superdrukowanie.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk wielkoformatowy, offsetowy i UV: banery, flagi, naklejki, systemy wystawiennicze' },
  // https://ultima-druk.pl/
  { name: 'Ultima Druk', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Szpacza 18-20/1, 51-417 Wrocław', phone: '+48 798 809 526', email: 'info@ultima-druk.pl', website: 'https://ultima-druk.pl', types: ['offset', 'digital', 'books', 'packaging'], description: 'Druk offsetowy i cyfrowy: ulotki, wizytówki, foldery, teczki, książki, kalendarze' },
  // https://webadruk.pl/
  { name: 'Webadruk', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'al. Armii Krajowej 61, 50-541 Wrocław', phone: '+48 570 240 980', email: 'info@webadruk.pl', website: 'https://webadruk.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy i wielkoformatowy: banery reklamowe, druk UV i lateksowy' },
  // https://wrodruk.pl/
  { name: 'Wrodruk', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Zachodnia 20/1P, 53-644 Wrocław', phone: '+48 71 355 24 48', email: 'wrodruk@wrodruk.pl', website: 'https://wrodruk.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, wielkoformatowy i małoformatowy, ksero' },
  // https://pikgroup.pl/
  { name: 'Drukarnia Pikgroup', city: 'Świdnica', voivodeship: 'dolnośląskie', address: 'ul. Westerplatte 53H, 58-100 Świdnica', phone: '+48 74 857 40 17', email: 'pikgroup@pikgroup.pl', website: 'https://pikgroup.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy i cyfrowy, reklama wielkoformatowa, systemy wystawiennicze' },
  // https://www.color-press.eu/
  { name: 'Color-Press', city: 'Święta Katarzyna', voivodeship: 'dolnośląskie', address: 'ul. Wrocławska 1, Biestrzyków, 55-010 Święta Katarzyna', phone: '+48 782 111 123', email: 'cp@color-press.eu', website: 'https://www.color-press.eu', types: ['digital', 'labels', 'online'], description: 'Druk etykiet samoprzylepnych na roli' },
  // https://zadzaczynow.pl/
  { name: 'Drukarnia Żądza Czynów', city: 'Barcin', voivodeship: 'kujawsko-pomorskie', address: 'ul. Pałucka 2, 88-190 Barcin', phone: '+48 723 895 745', email: 'info@zadzaczynow.pl', website: 'https://zadzaczynow.pl', types: ['large', 'labels', 'online'], description: 'Drukarnia internetowa: naklejki, pinsy, długopisy reklamowe, druk wielkoformatowy' },
  // https://atlanta-poligrafia.pl/
  { name: 'Atlanta Poligrafia', city: 'Brodnica', voivodeship: 'kujawsko-pomorskie', address: 'ul. Matejki 14c, 87-300 Brodnica', phone: '+48 56 697 04 27', email: 'atlanta.poligrafia@gmail.com', website: 'https://atlanta-poligrafia.pl', types: ['digital', 'large'], description: 'Druk laserowy i wielkoformatowy, wizytówki, ulotki, pieczątki, oprawy prac' },
  // https://petitgraf.pl/
  { name: 'Petitgraf', city: 'Brodnica', voivodeship: 'kujawsko-pomorskie', address: 'ul. Ustronie 51c, 87-300 Brodnica', phone: '+48 577 571 206', email: 'biuro@petitgraf.pl', website: 'https://petitgraf.pl', types: ['offset', 'packaging', 'labels'], description: 'Druk offsetowy opakowań, etykiet, ulotek, instrukcji, katalogów i materiałów POS' },
  // https://samindruk.pl/
  { name: 'Samindruk', city: 'Brodnica', voivodeship: 'kujawsko-pomorskie', address: 'ul. Sikorskiego 37, 87-300 Brodnica', phone: '+48 56 493 05 11', email: 'sd@samindruk.pl', website: 'https://samindruk.pl', types: ['offset'], description: 'Formularze, druki samokopiujące, koperty PIN, role z poddrukiem do personalizacji' },
  // https://www.artvisual.pl/
  { name: 'Art Visual', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'Cmentarna 84, 85-189 Bydgoszcz', phone: '+48 731 888 708', email: 'zamowienia@artvisual.pl', website: 'https://www.artvisual.pl', types: ['large', 'labels'], description: 'Druk na szkle, naklejki, etykiety, tablice reklamowe, banery, roll-upy, szyldy' },
  // https://etykietysamoprzylepne.pl/
  { name: 'Blue System', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Rynkowska 17d, 85-503 Bydgoszcz', phone: '+48 52 331 50 08', email: 'info@etykiety24.pl', website: 'https://etykietysamoprzylepne.pl', types: ['labels'], description: 'Etykiety samoprzylepne i taśmy termotransferowe TTR' },
  // https://drukarnia-amg.pl/
  { name: 'Drukarnia AMG', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Grunwaldzka 207 bud. B, 85-451 Bydgoszcz', phone: null, email: 'biuro@drukarnia-amg.pl', website: 'https://drukarnia-amg.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy, UV i wielkoformatowy, introligatornia, laser' },
  // https://abedik.pl/kontakt/
  { name: 'Drukarnia Abedik', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Glinki 84, 85-861 Bydgoszcz', phone: '+48 52 370 07 10', email: 'info@abedik.pl', website: 'https://abedik.pl', types: ['offset', 'books', 'packaging', 'labels'], description: 'Druk offsetowy: albumy, książki, katalogi, etykiety, opakowania, kalendarze' },
  // https://drukarniabydgoszcz.pl/
  { name: 'Drukarnia Bydgoszcz', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Gen. Józefa Dowbor-Muśnickiego 2/24, 85-793 Bydgoszcz', phone: '+48 668 883 434', email: 'info@drukarniabydgoszcz.pl', website: 'https://drukarniabydgoszcz.pl', types: ['digital', 'large'], description: 'Ulotki, wizytówki, plakaty, naklejki, katalogi, notesy i banery' },
  // https://franczak.com.pl/
  { name: 'Drukarnia Franczak', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Glinki 144, 85-861 Bydgoszcz', phone: '+48 52 365 37 40', email: 'druk@franczak.com.pl', website: 'https://franczak.com.pl', types: ['offset', 'digital', 'labels'], description: 'Druk fleksograficzny, cyfrowy i offsetowy etykiet, uszlachetnianie' },
  // https://www.dobrydruk.pl/
  { name: 'Drukarnia KRD', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Toruńska 109, 85-844 Bydgoszcz', phone: '+48 600 276 681', email: 'reklama@krd.info.pl', website: 'https://www.dobrydruk.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk cyfrowy, wielkoformatowy i offsetowy: banery, broszury, kalendarze' },
  // https://esdruk.pl/
  { name: 'ESDRUK', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Grunwaldzka 207, 85-451 Bydgoszcz', phone: null, email: 'biuro@esdruk.pl', website: 'https://esdruk.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy, UV i wielkoformatowy, introligatornia' },
  // https://kartonex.bydgoszcz.pl/
  { name: 'Kartonex', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Piękna 13, 85-303 Bydgoszcz', phone: '+48 52 373 42 13', email: 'biuro@kartonex.bydgoszcz.pl', website: 'https://kartonex.bydgoszcz.pl', types: ['packaging'], description: 'Produkcja opakowań z tektury falistej, opakowania kaszerowane' },
  // https://www.m-md.com.pl/
  { name: 'MaxMedia Develop', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Chełmżyńska 10, 85-459 Bydgoszcz', phone: '+48 606 948 634', email: 'sale@m-md.com.pl', website: 'https://www.m-md.com.pl', types: ['offset'], description: 'Druk offsetowy wysokonakładowy: katalogi, ulotki; produkcja worków PE' },
  // https://mediaxl.pl/
  { name: 'MediaXL', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Toruńska 328a, 85-880 Bydgoszcz', phone: '+48 52 370 14 70', email: 'grafik@mediaxl.pl', website: 'https://mediaxl.pl', types: ['large'], description: 'Druk wielkoformatowy UV na mediach sztywnych i elastycznych, nośniki reklamowe' },
  // https://megakop.pl/
  { name: 'Megakop Drukarnia', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. 3 Maja 6, 85-016 Bydgoszcz', phone: '+48 500 800 014', email: 'megakop@megakop.pl', website: 'https://megakop.pl', types: ['digital', 'large'], description: 'Druk cyfrowy: wizytówki, ulotki, plakaty, naklejki, nadruki na koszulkach i kubkach' },
  // https://multikop.pl/
  { name: 'Multikop', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Jagiellońska 97, 85-027 Bydgoszcz', phone: '+48 52 348 19 50', email: 'reklama@multikop.pl', website: 'https://multikop.pl', types: ['large'], description: 'Druk wielkoformatowy, materiały reklamowe i usługi ksero' },
  // https://www.polifax.pl/
  { name: 'Poli-Fax', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Boczna 10, 85-734 Bydgoszcz', phone: '+48 52 342 54 15', email: 'biuro@polifax.pl', website: 'https://www.polifax.pl', types: ['large'], description: 'Druk wielkoformatowy, plakaty, ulotki, oklejanie witryn i aut, nadruki na koszulkach' },
  // https://www.polishdruk.pl/
  { name: 'PolishDruk', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Przemysłowa 34, 85-758 Bydgoszcz', phone: '+48 52 348 93 11', email: null, website: 'https://www.polishdruk.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels', 'online'], description: 'Kalendarze, karty do gry, książki, broszury, ulotki, teczki, pudełka; druk cyfrowy' },
  // https://www.polraster.pl/
  { name: 'Polraster', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Orawska 19, 85-353 Bydgoszcz', phone: '+48 604 493 377', email: 'biuro@polraster.pl', website: 'https://www.polraster.pl', types: ['books'], description: 'Druk książek, katalogów, ulotek, map, kalendarzy, teczek i notesów' },
  // https://www.projektodruk.pl/
  { name: 'ProjektoDruk', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Ks. H. Szumana 17, 85-796 Bydgoszcz', phone: '+48 796 551 511', email: 'info@projektodruk.pl', website: 'https://www.projektodruk.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Ulotki, wizytówki, kalendarze, katalogi, notesy, plakaty, banery; zamówienia online' },
  // https://replika.pl/
  { name: 'Replika', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Fordońska 24, 85-085 Bydgoszcz', phone: '+48 508 509 421', email: null, website: 'https://replika.pl', types: ['large', 'labels'], description: 'Naklejki, etykiety, oznakowanie, naklejki Braille\'a, druk wielkoformatowy' },
  // https://unigraf-bydgoszcz.pl/
  { name: 'Unigraf', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Głębinowa 5, 85-001 Bydgoszcz', phone: '+48 605 488 594', email: 'info@unigraf.bydgoszcz.pl', website: 'https://unigraf-bydgoszcz.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Kalendarze, albumy, foldery, broszury, plakaty, segregatory; skład do druku' },
  // https://xb.com.pl/
  { name: 'XB', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Wczasowa 35, 85-155 Bydgoszcz', phone: '+48 697 008 149', email: 'xb@xb.com.pl', website: 'https://xb.com.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, nadruki na odzieży, grawerowanie laserowe, gadżety reklamowe' },
  // https://drukarniachelmno.eu/
  { name: 'Drukarnia Chełmno', city: 'Chełmno', voivodeship: 'kujawsko-pomorskie', address: 'ul. Rycerska 19, 86-200 Chełmno', phone: '+48 56 686 28 84', email: 'biuro@drukarniachelmno.eu', website: 'https://drukarniachelmno.eu', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy: ulotki, foldery, broszury, katalogi, teczki, wizytówki' },
  // https://raster24.pl/
  { name: 'Raster24', city: 'Dąbrowa Chełmińska', voivodeship: 'kujawsko-pomorskie', address: 'ul. Chełmińska 24, 86-070 Dąbrowa Chełmińska', phone: '+48 507 180 407', email: 'biuro@raster24.pl', website: 'https://raster24.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels'], description: 'Ulotki, gazetki, katalogi, książki, naklejki, kalendarze, kartony i opakowania' },
  // https://kmd-druk.pl/
  { name: 'KMD', city: 'Grudziądz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Kalinkowa 6, 86-300 Grudziądz', phone: '+48 56 643 78 88', email: 'biuro@kmd-druk.pl', website: 'https://kmd-druk.pl', types: ['offset', 'digital', 'large'], description: 'Studio reklamy i druku: druk cyfrowy, offsetowy i wielkoformatowy' },
  // https://lama-reklama.pl/
  { name: 'Lama', city: 'Grudziądz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Droga Pomorska 16, 86-300 Grudziądz', phone: null, email: 'lama@lama-reklama.pl', website: 'https://lama-reklama.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy i cyfrowy: wizytówki, ulotki, szyldy, naklejki, oklejanie pojazdów' },
  // https://armara.pl/
  { name: 'Armara', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Konwaliowa 7, 88-100 Inowrocław', phone: '+48 52 357 34 09', email: 'biuro@armara.pl', website: 'https://armara.pl', types: ['offset', 'digital', 'large'], description: 'Druk materiałów reklamowych, reklamy zewnętrzne, nadruki na odzieży' },
  // https://cmyk-teznia.pl/
  { name: 'CMYK-Tężnia', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: null, phone: null, email: 'tyronx1@int.pl', website: 'https://cmyk-teznia.pl', types: ['offset', 'digital', 'large'], description: 'Druk reklamowy i wielkoformatowy, gadżety reklamowe' },
  // https://druk-intro.pl/
  { name: 'Druk-Intro', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Świętokrzyska 32, 88-100 Inowrocław', phone: null, email: 'sekretariat@druk-intro.pl', website: 'https://druk-intro.pl', types: ['offset', 'books'], description: 'Druk i oprawa książek, uszlachetnianie okładek, kompletowanie i pakowanie' },
  // https://www.pozkal.pl/kontakt.html
  { name: 'Drukarnia Pozkal', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Cegielna 10/12, 88-100 Inowrocław', phone: '+48 52 354 27 00', email: 'sekretariat@pozkal.pl', website: 'https://www.pozkal.pl', types: ['offset', 'digital', 'books'], description: 'Drukarnia dziełowa: druk offsetowy i cyfrowy książek, oprawa twarda i miękka' },
  // https://totem.com.pl/kontakt/
  { name: 'Drukarnia Totem', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Jacewska 89, 88-100 Inowrocław', phone: '+48 52 354 00 40', email: 'kontakt@totem.com.pl', website: 'https://totem.com.pl', types: ['digital', 'books'], description: 'Cyfrowa drukarnia książek: oprawa twarda, miękka, spiralowa i zintegrowana' },
  // https://plotino.pl/
  { name: 'Plotino', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Św. Ducha 112, 88-100 Inowrocław', phone: '+48 600 266 333', email: 'biuro@plotino.pl', website: 'https://plotino.pl', types: ['offset', 'digital', 'large'], description: 'Druk ulotek, wizytówek, plakatów, kalendarzy i banerów, szyldy, oklejanie pojazdów' },
  // https://argrafit.pl/
  { name: 'Plotino & Grafit', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Toruńska 181, 88-100 Inowrocław', phone: '+48 501 649 800', email: 'biuro@argrafit.pl', website: 'https://argrafit.pl', types: ['large'], description: 'Druk wielkoformatowy, kasetony, litery przestrzenne, pylony, oklejanie pojazdów' },
  // https://novacode.pl/
  { name: 'Novacode', city: 'Kruszyn Krajeński', voivodeship: 'kujawsko-pomorskie', address: 'ul. Ceramiczna 15, Kruszyn Krajeński, 86-005 Białe Błota', phone: '+48 52 374 10 10', email: 'biuro@novacode.pl', website: 'https://novacode.pl', types: ['digital', 'packaging', 'labels'], description: 'Druk etykiet samoprzylepnych, banderoli, etykiet termokurczliwych, opakowań saszetkowych' },
  // https://vitex-cgd.pl/
  { name: 'Vitex', city: 'Lisewo', voivodeship: 'kujawsko-pomorskie', address: 'Lisewo 52, 87-400 Golub-Dobrzyń', phone: null, email: 'kontakt@vitex-cgd.pl', website: 'https://vitex-cgd.pl', types: ['large'], description: 'Druk i reklama zewnętrzna, oklejanie pojazdów, znakowanie odzieży, gadżety' },
  // https://con-graph.pl/
  { name: 'Con-Graph', city: 'Lubicz Górny', voivodeship: 'kujawsko-pomorskie', address: 'ul. Nowa 2, 87-162 Lubicz Górny', phone: '+48 607 388 087', email: 'sekretariat@con-graph.pl', website: 'https://con-graph.pl', types: ['offset', 'packaging'], description: 'Druk offsetowy opakowań; hot stamping, lakierowanie wybiórcze, tłoczenie, laminacja' },
  // https://lumistudio.pl/
  { name: 'Lumi Studio', city: 'Lubień Kujawski', voivodeship: 'kujawsko-pomorskie', address: 'ul. Kaliska 54, 87-840 Lubień Kujawski', phone: '+48 531 055 290', email: 'biuro@lumistudio.pl', website: 'https://lumistudio.pl', types: ['digital', 'large'], description: 'Druk cyfrowy: karty do gry, wizytówki, ulotki, plakaty, kalendarze' },
  // https://www.emix.net.pl/
  { name: 'Drukarnia EMIX', city: 'Odolion', voivodeship: 'kujawsko-pomorskie', address: 'ul. Piaskowa 10, 87-700 Odolion', phone: '+48 601 656 119', email: null, website: 'https://www.emix.net.pl', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy, sitodruk, tampondruk: ulotki, książki, etykiety, opakowania' },
  // https://www.pergamus.pl/
  { name: 'Pergamus', city: 'Osielsko', voivodeship: 'kujawsko-pomorskie', address: 'ul. Blacharska 13, 86-031 Osielsko', phone: '+48 606 282 131', email: 'biuro@pergamus.pl', website: 'https://www.pergamus.pl', types: ['offset', 'digital', 'books', 'packaging'], description: 'Druk cyfrowy i offsetowy, introligatornia: kalendarze, katalogi, książki, opakowania' },
  // https://flekso-pak.pl/
  { name: 'Flekso-Pak', city: 'Pigża', voivodeship: 'kujawsko-pomorskie', address: 'Pigża, ul. Szkolna 3, 87-152 Łubianka', phone: '+48 56 674 09 16', email: 'office@flekso-pak.pl', website: 'https://flekso-pak.pl', types: ['packaging'], description: 'Folie i opakowania foliowe z nadrukiem fleksograficznym' },
  // https://www.pikselrypin.pl/
  { name: 'Piksel Pracownia Reklamy', city: 'Rypin', voivodeship: 'kujawsko-pomorskie', address: 'ul. Piłsudskiego 71B, 87-500 Rypin', phone: '+48 54 421 91 52', email: 'pracownia@pikselrypin.pl', website: 'https://www.pikselrypin.pl', types: ['large'], description: 'Druk wielkoformatowy, szyldy, kasetony, oklejanie samochodów, frezowanie CNC' },
  // https://nakon.pl/
  { name: 'Nakon', city: 'Sulnowo', voivodeship: 'kujawsko-pomorskie', address: 'ul. Brzozowa 1, 86-100 Sulnowo', phone: '+48 52 331 32 72', email: 'biuro@nakon.pl', website: 'https://nakon.pl', types: ['offset', 'packaging'], description: 'Druk offsetowy i UV LED opakowań kartonowych, uszlachetnianie, sztancowanie' },
  // https://www.drukarniadaniel.pl/
  { name: 'Drukarnia Daniel', city: 'Sępólno Krajeńskie', voivodeship: 'kujawsko-pomorskie', address: 'ul. Wiatrakowa, 89-400 Sępólno Krajeńskie', phone: '+48 52 388 38 56', email: 'daniel@drukarniadaniel.pl', website: 'https://www.drukarniadaniel.pl', types: ['digital', 'large'], description: 'Druk od jednej sztuki, wydruki wielkoformatowe: banery, folie, roll-upy' },
  // https://advertic.pl/
  { name: 'Advertic', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: null, phone: '+48 537 300 260', email: 'biuro@advertic.pl', website: 'https://advertic.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk materiałów reklamowych dla firm, gadżety reklamowe z nadrukiem' },
  // https://www.copyhaven.pl/
  { name: 'Copy Haven', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Fałata 22, 87-100 Toruń', phone: null, email: 'biuro@copyhaven.pl', website: 'https://www.copyhaven.pl', types: ['offset', 'large', 'online'], description: 'Druk offsetowy i wielkoformatowy, projekty graficzne, materiały reklamowe' },
  // https://drukarniatorun.pl/
  { name: 'DMI Media', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Legionów 119B, 87-100 Toruń', phone: '+48 56 663 68 97', email: 'biuro@dmimedia.pl', website: 'https://drukarniatorun.pl', types: ['large', 'labels'], description: 'Druk plakatów, banerów, naklejek, wizytówek i ulotek' },
  // https://danprint.pl/
  { name: 'Dan Print', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Bydgoska 62/8, 87-100 Toruń', phone: '+48 56 675 88 39', email: 'danprintsc@gmail.com', website: 'https://danprint.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy i wielkoformatowy, naklejki 3D, etykiety na rolce, magnesy' },
  // https://ed.torun.pl/
  { name: 'Drukarnia ED', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Świerkowa 2, 87-100 Toruń', phone: null, email: 'ed@mga.com.pl', website: 'https://ed.torun.pl', types: ['digital', 'large'], description: 'Druk reklamowy: ulotki, plakaty, katalogi, druk wielkoformatowy, projektowanie' },
  // https://klanad.pl/
  { name: 'Drukarnia Klanad', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Grudziądzka 159D, 87-100 Toruń', phone: '+48 56 655 36 42', email: 'sekretariat@klanad.pl', website: 'https://klanad.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk fleksograficzny, offsetowy i cyfrowy: etykiety, opakowania, akcydensy' },
  // https://drukarniasalus.pl/
  { name: 'Drukarnia Salus', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'Szosa Chełmińska 50, 87-100 Toruń', phone: '+48 56 661 09 59', email: 'biuro@drukarniasalus.pl', website: 'https://drukarniasalus.pl', types: ['books'], description: 'Ulotki, plakaty, katalogi, wizytówki, zaproszenia, dyplomy, kalendarze, książki' },
  // https://drukarnia.torun.pl/
  { name: 'Drukarnia Toruń', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Juliana Fałata 22, 87-100 Toruń', phone: '+48 500 837 070', email: 'biuro@drukarnia.torun.pl', website: 'https://drukarnia.torun.pl', types: ['offset', 'large'], description: 'Druk wielkoformatowy i offsetowy: banery, ulotki, plakaty, katalogi, naklejki, tablice' },
  // https://duzyformat.com.pl/
  { name: 'Duży Format', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Polna 129, 87-100 Toruń', phone: '+48 56 653 00 35', email: 'duzy@duzyformat.com.pl', website: 'https://duzyformat.com.pl', types: ['large'], description: 'Druk wielkoformatowy, projektowanie reklamy i branding' },
  // https://www.firmakikus.pl/
  { name: 'Kikuś', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Prosta 22, 87-100 Toruń', phone: '+48 56 652 22 99', email: 'firmakikus@gmail.com', website: 'https://www.firmakikus.pl', types: ['digital', 'large'], description: 'Pieczątki, wizytówki, ulotki, naklejki, plakaty, banery i roll-upy' },
  // https://machinadruku.pl/
  { name: 'Machina Druku', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'Szosa Bydgoska 50, 87-100 Toruń', phone: '+48 56 651 97 81', email: 'info@machinadruku.pl', website: 'https://machinadruku.pl', types: ['offset', 'digital', 'books'], description: 'Druk książek i publikacji dla wydawnictw, druk offsetowy i cyfrowy' },
  // https://paktorun.pl/
  { name: 'PAK', city: 'Toruń', voivodeship: 'kujawsko-pomorskie', address: 'ul. Towarowa 15, 87-100 Toruń', phone: '+48 56 657 11 10', email: 'sekretariat@pak.torun.pl', website: 'https://paktorun.pl', types: ['packaging', 'labels'], description: 'Druk fleksograficzny opakowań foliowych do żywności: folie, worki, flowpack, etykiety' },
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
  // https://lumak.pl/
  { name: 'Lumak-Poligrafia', city: 'Włocławek', voivodeship: 'kujawsko-pomorskie', address: 'ul. Stodólna 59, 87-800 Włocławek', phone: '+48 533 332 814', email: 'drukarnia@lumak.pl', website: 'https://lumak.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Druk UV, offsetowy, cyfrowy, fleksograficzny i wielkoformatowy' },
  // https://red-dot.com.pl/
  { name: 'RedDot', city: 'Włocławek', voivodeship: 'kujawsko-pomorskie', address: 'Plac Wolności 1 lok. 4, 87-800 Włocławek', phone: '+48 782 835 973', email: 'druk@red-dot.com.pl', website: 'https://red-dot.com.pl', types: ['digital', 'large'], description: 'Wydruki CAD i wielkoformatowe, druk cyfrowy' },
  // https://polinal.eu/
  { name: 'Polinal', city: 'Żnin', voivodeship: 'kujawsko-pomorskie', address: 'ul. Orzeszkowej 9, 88-400 Żnin', phone: '+48 52 552 45 96', email: 'hello@polinal.eu', website: 'https://polinal.eu', types: ['labels'], description: 'Produkcja naklejek, etykiet samoprzylepnych, emblematów 3D i tabliczek z logo' },
  // https://drukarnianaklejek.pl/
  { name: 'akebi.media', city: 'Żnin', voivodeship: 'kujawsko-pomorskie', address: 'ul. Sądowa 4, 88-400 Żnin', phone: '+48 604 414 746', email: 'biuro@akebi.pl', website: 'https://drukarnianaklejek.pl', types: ['digital', 'labels', 'online'], description: 'Druk etykiet samoprzylepnych i naklejek, sklep internetowy' },
  // https://e-naklejki.com/
  { name: 'e-naklejki', city: 'Żnin', voivodeship: 'kujawsko-pomorskie', address: 'Januszkowo 12A, 88-400 Żnin', phone: '+48 693 702 191', email: 'doradca@e-naklejki.com', website: 'https://e-naklejki.com', types: ['labels', 'online'], description: 'Druk naklejek na zamówienie i etykiet na roli' },
  // https://drukarniabp.pl/
  { name: 'DrukarniaBP', city: 'Biała Podlaska', voivodeship: 'lubelskie', address: 'ul. Witoroska 47, 21-500 Biała Podlaska', phone: '+48 888 357 367', email: 'info@drukarniabp.pl', website: 'https://drukarniabp.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, ulotki, banery, plakaty, roll-upy, kasetony LED' },
  // https://margrafbp.pl/
  { name: 'Margraf', city: 'Biała Podlaska', voivodeship: 'lubelskie', address: 'ul. Prosta 7, 21-500 Biała Podlaska', phone: '+48 884 903 993', email: 'biuro@margrafbp.pl', website: 'https://margrafbp.pl', types: ['digital', 'large'], description: 'Poligrafia, druk wielkoformatowy, banery, nadruki, gadżety, oznakowanie firm' },
  // https://drukalo.pl/
  { name: 'drukalo', city: 'Biała Podlaska', voivodeship: 'lubelskie', address: 'ul. Kazimierza Tetmajera-Przerwy 10, 21-500 Biała Podlaska', phone: null, email: 'hej@drukalo.pl', website: 'https://drukalo.pl', types: ['offset', 'digital', 'online'], description: 'Drukarnia online: ulotki, wizytówki, plakaty' },
  // https://www.bilka.com.pl/
  { name: 'Bilka Bis', city: 'Biłgoraj', voivodeship: 'lubelskie', address: 'Cicha 4a, 23-400 Biłgoraj', phone: '+48 84 686 63 32', email: 'bilka@ceti.com.pl', website: 'https://www.bilka.com.pl', types: ['offset', 'digital', 'labels'], description: 'Druk cyfrowy i offsetowy, sitodruk, sublimacja, etykiety; trofea, medale, gadżety' },
  // https://pikulmedia.pl/
  { name: 'Pikul Media', city: 'Biłgoraj', voivodeship: 'lubelskie', address: 'ul. Armii Kraków 57, 23-400 Biłgoraj', phone: '+48 503 313 502', email: 'pikulmedia@gmail.com', website: 'https://pikulmedia.pl', types: ['large'], description: 'Druk wielkoformatowy i poligrafia, banery, kasetony, litery przestrzenne 3D' },
  // https://image-reklama.pl/
  { name: 'IMAGE', city: 'Chełm', voivodeship: 'lubelskie', address: 'ul. Hutnicza 30, 22-100 Chełm', phone: '+48 82 565 52 32', email: 'biuro@image-reklama.pl', website: 'https://image-reklama.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy i cyfrowy, reklama wizualna, gadżety reklamowe' },
  // https://poligrafiawschod.pl/
  { name: 'Poligrafia Wschód', city: 'Chełm', voivodeship: 'lubelskie', address: 'ul. Karola Szymanowskiego 4, 22-100 Chełm', phone: '+48 530 340 350', email: 'info@poligrafiawschod.pl', website: 'https://poligrafiawschod.pl', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy i wielkoformatowy: banery, plakaty, rollupy, broszury, etykiety' },
  // https://dotmedia.pl/
  { name: 'dotMedia', city: 'Kraśnik', voivodeship: 'lubelskie', address: 'ul. Przemysłowa 21, 23-200 Kraśnik', phone: '+48 81 825 10 20', email: 'biuro@dotmedia.pl', website: 'https://dotmedia.pl', types: ['large'], description: 'Druk wielkoformatowy, materiały POS, naklejki reklamowe, montaż i logistyka' },
  // https://www.egoart.pl/
  { name: 'EGO ART', city: 'Krępiec', voivodeship: 'lubelskie', address: 'ul. Olimpijczyków 48, 21-007 Krępiec', phone: '+48 790 335 560', email: 'info@egoart.pl', website: 'https://www.egoart.pl', types: ['large', 'online'], description: 'Szyldy, litery 3D, kasetony LED, tablice i druk dla firm, wycena i zamówienia online' },
  // https://drukarnia-dako.pl/
  { name: 'Drukarnia DAKO', city: 'Lubartów', voivodeship: 'lubelskie', address: 'ul. Kozłowiecka 8, 21-100 Lubartów', phone: '+48 81 852 66 55', email: 'poczta@drukarnia-dako.pl', website: 'https://drukarnia-dako.pl', types: ['offset', 'packaging'], description: 'Druk i produkcja opakowań i kartonów z nadrukiem' },
  // https://www.pegwan.com/
  { name: 'Drukarnia Pegwan', city: 'Lubartów', voivodeship: 'lubelskie', address: 'ul. Strefowa 4, 21-100 Lubartów', phone: '+48 81 855 14 02', email: null, website: 'https://www.pegwan.com', types: ['offset', 'labels'], description: 'Druk etykiet' },
  // https://kartoniki.pl/
  { name: 'Kartoniki.pl', city: 'Lubartów', voivodeship: 'lubelskie', address: 'ul. Powstańców Warszawy 58, 21-100 Lubartów', phone: '+48 81 440 53 65', email: 'kontakt@kartoniki.pl', website: 'https://kartoniki.pl', types: ['packaging', 'online'], description: 'Kartony i opakowania z tektury falistej na wymiar, z zadrukiem, kalkulator online' },
  // https://netgraph.eu/
  { name: 'Netgraph', city: 'Lubartów', voivodeship: 'lubelskie', address: 'ul. 3 Maja 5, 21-100 Lubartów', phone: '+48 607 132 280', email: 'info@netgraph.eu', website: 'https://netgraph.eu', types: ['digital', 'large'], description: 'Druk wielkoformatowy, cyfrowy i 3D, materiały reklamowe' },
  // https://ascglobal.pl/
  { name: 'ASC Global', city: 'Lublin', voivodeship: 'lubelskie', address: 'ul. M.C. Skłodowskiej 52/2, 20-029 Lublin', phone: '+48 81 533 71 49', email: 'zamowienia@ascglobal.pl', website: 'https://ascglobal.pl', types: ['offset', 'digital', 'large'], description: 'Plakaty, ulotki, banery, wizytówki, druk wielkoformatowy, grawerowanie, pieczątki' },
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
  // https://ognik-reklamy.pl/
  { name: 'Ognik', city: 'Parczew', voivodeship: 'lubelskie', address: 'ul. Biernackiego 14, 21-200 Parczew', phone: '+48 697 713 358', email: 'biuro@ognik-reklamy.pl', website: 'https://ognik-reklamy.pl', types: ['large', 'labels', 'online'], description: 'Druk naklejek i etykiet na arkuszach i w rolce, banery; zamówienia online' },
  // https://drukarniawisla.pl/
  { name: 'Drukarnia Wisła', city: 'Puławy', voivodeship: 'lubelskie', address: 'ul. Dęblińska 6, 24-100 Puławy', phone: '+48 81 886 74 44', email: 'wisladruk@poczta.onet.pl', website: 'https://drukarniawisla.pl', types: ['offset', 'books', 'packaging'], description: 'Druk offsetowy: opakowania i publikacje, projektowanie, uszlachetnianie' },
  // https://druczki.eu/
  { name: 'Druczki.eu', city: 'Radzyń Podlaski', voivodeship: 'lubelskie', address: 'ul. Słowackiego 12, 21-300 Radzyń Podlaski', phone: '+48 83 413 00 41', email: 'sklep@druczki.eu', website: 'https://druczki.eu', types: ['digital', 'large', 'online'], description: 'Drukarnia internetowa: ulotki, wizytówki, plakaty, druki samokopiujące, koperty' },
  // https://zamdruk.pl/
  { name: 'Zamdruk', city: 'Zamość', voivodeship: 'lubelskie', address: 'Skokówka, ul. Ogrodnicza 34, 22-400 Zamość', phone: '+48 84 639 27 97', email: 'zamdruk@op.pl', website: 'https://zamdruk.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Drukarnia: druk offsetowy, cyfrowy i wielkoformatowy' },
  // https://drukirecept.pl/
  { name: 'Awi Druk', city: 'Łuków', voivodeship: 'lubelskie', address: 'ul. Międzyrzecka 60, 21-400 Łuków', phone: '+48 605 328 622', email: 'poczta@drukirecept.pl', website: 'https://drukirecept.pl', types: ['online'], description: 'Druk recept lekarskich numerowanych z kodem kreskowym, zamówienia przez internet' },
  // https://awartpress.pl/
  { name: 'AwartPress', city: 'Świdnik', voivodeship: 'lubelskie', address: null, phone: '+48 607 360 443', email: 'info@awartpress.pl', website: 'https://awartpress.pl', types: ['offset', 'digital', 'large'], description: 'Agencja reklamowa i drukarnia: druk offsetowy, cyfrowy i wielkoformatowy' },
  // https://drukurs.pl/
  { name: 'Drukarnia Drukurs', city: 'Świdnik', voivodeship: 'lubelskie', address: 'ul. Warsztatowa 10, 21-040 Świdnik', phone: null, email: 'drukurs@gmail.com', website: 'https://drukurs.pl', types: ['large'], description: 'Dyplomy, ulotki, plakaty, wizytówki; drukarnia prowadzona przez Fundację CIS' },
  // https://www.impresja-studio.pl/
  { name: 'IMPRESJA Studio Reklamy', city: 'Drezdenko', voivodeship: 'lubuskie', address: 'Rąpin 61, 66-530 Drezdenko', phone: '+48 604 588 746', email: 'biuro@impresja-studio.pl', website: 'https://www.impresja-studio.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, pieczątki, gadżety reklamowe, fotostudio' },
  // https://anart.eu/
  { name: 'Anart', city: 'Gorzów Wielkopolski', voivodeship: 'lubuskie', address: null, phone: '+48 95 735 29 93', email: 'marketing@anart.eu', website: 'https://anart.eu', types: ['large'], description: 'Oklejanie pojazdów, kasetony podświetlane, bilboardy, druk reklamowy' },
  // https://cyfrowyformat.pl/
  { name: 'Drukarnia Format', city: 'Gorzów Wielkopolski', voivodeship: 'lubuskie', address: 'ul. Kos. Gdyńskich 77, 66-400 Gorzów Wielkopolski', phone: '+48 95 720 64 37', email: 'format-sc@wp.pl', website: 'https://cyfrowyformat.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, ksero, projektowanie' },
  // https://sonar.pl/kontakt
  { name: 'Drukarnia Sonar', city: 'Gorzów Wielkopolski', voivodeship: 'lubuskie', address: 'ul. Kostrzyńska 89, 66-400 Gorzów Wielkopolski', phone: '+48 95 725 04 70', email: 'biuro@sonar.pl', website: 'https://sonar.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy, wielkoformatowy i UV, nadruki na koszulkach' },
  // https://lcp24.pl/
  { name: 'LCP24', city: 'Gorzów Wielkopolski', voivodeship: 'lubuskie', address: 'ul. Wyszyńskiego 38, 66-400 Gorzów Wielkopolski', phone: '+48 791 211 075', email: 'biuro@lcp24.pl', website: 'https://lcp24.pl', types: ['digital', 'large', 'online'], description: 'Drukarnia internetowa: zaproszenia, druk cyfrowy, banery, billboardy' },
  // https://drukarnia-wielkoformatowa.pl/
  { name: 'Digitalproject', city: 'Janczewo', voivodeship: 'lubuskie', address: 'ul. Słoneczna 10, 66-431 Janczewo', phone: '+48 609 009 488', email: 'biuro@drukarnia-wielkoformatowa.pl', website: 'https://drukarnia-wielkoformatowa.pl', types: ['large', 'labels'], description: 'Druk wielkoformatowy HP Latex: banery, folie, naklejki, etykiety, fototapety' },
  // https://rolpex.pl/
  { name: 'Rol-Pex', city: 'Nowa Sól', voivodeship: 'lubuskie', address: 'ul. Wilcza 13, 67-100 Nowa Sól', phone: '+48 68 458 15 77', email: 'drukarnia@rolpex.pl', website: 'https://rolpex.pl', types: ['offset', 'digital', 'large', 'packaging'], description: 'Druk offsetowy i cyfrowy, opakowania na zamówienie, hurtownia papiernicza' },
  // https://papayaprint.pl/
  { name: 'Papaya Print', city: 'Sulechów', voivodeship: 'lubuskie', address: 'ul. Piaskowa 1, 66-100 Sulechów', phone: '+48 68 385 28 99', email: 'biuro@papayaprint.pl', website: 'https://papayaprint.pl', types: ['large'], description: 'Druk wielkoformatowy, ulotki, wizytówki, banery, szyldy, znakowanie odzieży' },
  // https://wydrukujemy.to/
  { name: 'Wydrukujemy.to', city: 'Sulechów', voivodeship: 'lubuskie', address: 'ul. Czereśniowa 4, 66-100 Sulechów', phone: '+48 68 451 13 67', email: 'sklep@wydrukujemy.to', website: 'https://wydrukujemy.to', types: ['offset', 'digital', 'large', 'books', 'labels', 'online'], description: 'Drukarnia internetowa: naklejki, wizytówki, ulotki, katalogi, kalendarze, roll-upy' },
  // https://drukarniasikorscy.pl/
  { name: 'Drukarnia Sikorscy', city: 'Szprotawa', voivodeship: 'lubuskie', address: 'ul. Bronka Kozaka 9A, 67-300 Szprotawa', phone: '+48 669 904 020', email: 'biuro@drukarniasikorscy.pl', website: 'https://drukarniasikorscy.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy, poligrafia, szyldy, kasetony, oklejanie pojazdów, znakowanie odzieży' },
  // https://druckort.pl/
  { name: 'Druckort', city: 'Słubice', voivodeship: 'lubuskie', address: 'ul. Wrocławska 5E, 69-100 Słubice', phone: '+48 95 758 62 46', email: 'biuro@signumexpress.pl', website: 'https://druckort.pl', types: ['large'], description: 'Druk wielkoformatowy, ulotki, wizytówki, banery, naklejki, tablice, znakowanie odzieży' },
  // https://martexpoligrafia.com.pl/
  { name: 'Drukarnia Martex', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Wł. Łokietka 5, 65-221 Zielona Góra', phone: '+48 68 320 87 99', email: 'drukarniamartex@op.pl', website: 'https://martexpoligrafia.com.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy' },
  // https://druklanet.pl/
  { name: 'Druklanet', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Trasa Północna 2, 65-119 Zielona Góra', phone: '+48 535 545 788', email: 'bok@drukla.net', website: 'https://druklanet.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: wizytówki, ulotki, plakaty, etykiety, notesy' },
  // https://e-studio.com.pl/
  { name: 'E-studio', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Niecała 2d, 65-245 Zielona Góra', phone: '+48 503 196 867', email: 'e-studio@e-studio.com.pl', website: 'https://e-studio.com.pl', types: ['digital', 'large', 'books'], description: 'Druk cyfrowy, dokumentacja techniczna, książki, wielki format, naklejki, kalendarze' },
  // https://fortis.net.pl/
  { name: 'Fortis', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'Jana z Kolna 16, 65-014 Zielona Góra', phone: '+48 68 477 21 30', email: 'info@fortis.net.pl', website: 'https://fortis.net.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy, cyfrowy, UV i soczewkowy 3D, materiały POS, opakowania' },
  // https://pikprint.pl/
  { name: 'PIK Print', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Lotników 5, 65-138 Zielona Góra', phone: '+48 797 244 988', email: 'druk@pikprint.pl', website: 'https://pikprint.pl', types: ['digital', 'large', 'books', 'packaging'], description: 'Druk cyfrowy: wizytówki, ulotki, książki, katalogi, pudełka, banery, roll-upy' },
  // https://recyklus.com/
  { name: 'Recyklus', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Kożuchowska 20b, 65-364 Zielona Góra', phone: '+48 506 950 100', email: 'info@recyklus.com', website: 'https://recyklus.com', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Opakowania produktowe, ulotki, kalendarze, książki, katalogi, teczki, notesy' },
  // https://sangraf.pl/
  { name: 'Sangraf', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Błotna 3A, 65-133 Zielona Góra', phone: '+48 68 324 50 77', email: 'sangraf@sangraf.pl', website: 'https://sangraf.pl', types: ['labels', 'online'], description: 'Naklejki 3D i żywiczne, etykiety samoprzylepne, nadruki na odzieży i gadżetach' },
  // https://www.terraprinting.eu/
  { name: 'Terraprinting', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Osadnicza 35, 65-785 Zielona Góra', phone: '+48 796 116 800', email: 'biuro@terraprinting.eu', website: 'https://www.terraprinting.eu', types: ['large', 'labels'], description: 'Druk naklejek i banerów, nadruki na odzieży: sitodruk, DTF, sublimacja' },
  // https://winnydruk.pl/
  { name: 'Winny Druk', city: 'Zielona Góra', voivodeship: 'lubuskie', address: null, phone: '+48 888 284 594', email: null, website: 'https://winnydruk.pl', types: ['large', 'labels'], description: 'Oklejanie samochodów i witryn, druk naklejek i etykiet samoprzylepnych' },
  // https://xerotronic.pl/
  { name: 'XEROtronic', city: 'Zielona Góra', voivodeship: 'lubuskie', address: null, phone: '+48 68 326 65 39', email: 'druk@xerotronic.pl', website: 'https://xerotronic.pl', types: ['digital', 'large'], description: 'Wydruki, plakaty, ulotki, wizytówki, projekty graficzne' },
  // https://n2ostudio.pl/
  { name: 'n2oStudio', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Wiejska 3/30a-1, 65-609 Zielona Góra', phone: '+48 792 633 083', email: 'info@n2ostudio.pl', website: 'https://n2ostudio.pl', types: ['digital'], description: 'Druk cyfrowy, reklama zewnętrzna, nadruki na odzieży, folie okienne' },
  // https://sdruku.pl/
  { name: 'Świat Druku', city: 'Zielona Góra', voivodeship: 'lubuskie', address: 'ul. Piaskowa 4, 65-209 Zielona Góra', phone: '+48 68 328 40 80', email: 'druk@sdruku.pl', website: 'https://sdruku.pl', types: ['large'], description: 'Druk wielkoformatowy, poligrafia, introligatornia, pieczątki, gadżety' },
  // https://digitalagencja.pl/
  { name: 'Digital Agencja', city: 'Świebodzin', voivodeship: 'lubuskie', address: 'ul. Konarskiego 8, 66-200 Świebodzin', phone: '+48 502 285 246', email: null, website: 'https://digitalagencja.pl', types: ['offset', 'digital', 'large'], description: 'Studio reklamy z drukarnią: ulotki, plakaty, banery, szyldy, wizytówki, odzież reklamowa' },
  // https://rekart.pl/
  { name: 'RekArt', city: 'Świebodzin', voivodeship: 'lubuskie', address: 'ul. Kupiecka 17, 66-200 Świebodzin', phone: '+48 723 659 868', email: 'rekart@rekart.pl', website: 'https://rekart.pl', types: ['large'], description: 'Druk wielkoformatowy, banery, litery świetlne, reklama zewnętrzna i wewnętrzna' },
  // https://www.studiodruku.info/
  { name: 'Studio Druku Creative', city: 'Świebodzin', voivodeship: 'lubuskie', address: 'ul. Poprzeczna 25, 66-200 Świebodzin', phone: null, email: 'kontakt@studiodruku.info', website: 'https://www.studiodruku.info', types: ['large'], description: 'Druk wielkoformatowy, banery, oklejanie samochodów i witryn, szyldy' },
  // https://www.colourdesign.pl/
  { name: 'Colourdesign', city: 'Żary', voivodeship: 'lubuskie', address: null, phone: null, email: 'kontakt@colourdesign.pl', website: 'https://www.colourdesign.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, roll-upy, ścianki, systemy wystawiennicze, gadżety reklamowe' },
  // https://www.chroma.pl/pl/kontakt
  { name: 'Drukarnia Chroma', city: 'Żary', voivodeship: 'lubuskie', address: 'ul. Przemysłowa 5, 68-200 Żary', phone: '+48 68 477 21 00', email: 'online@chroma.pl', website: 'https://www.chroma.pl', types: ['offset', 'large', 'labels', 'online'], description: 'Drukarnia internetowa: ulotki, plakaty, katalogi, kalendarze, etykiety, banery' },
  // https://megraf.pl/
  { name: 'Megraf', city: 'Brwinów', voivodeship: 'mazowieckie', address: 'ul. Orzeszkowej 1, 05-840 Brwinów', phone: '+48 22 729 63 20', email: 'megraf@megraf.pl', website: 'https://megraf.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy (także LED UV), cyfrowy i wielkoformatowy; introligatornia' },
  // https://www.solvent-studio.pl/
  { name: 'Solvent Studio', city: 'Błonie', voivodeship: 'mazowieckie', address: 'ul. Szkolna 2C, 05-870 Błonie', phone: '+48 608 482 193', email: 'solventstudio@gmail.com', website: 'https://www.solvent-studio.pl', types: ['large'], description: 'Druk wielkoformatowy, cięcie folii, frezowanie CNC, litery 3D i kasetony' },
  // https://graw-graf.pl/
  { name: 'Graw-Graf', city: 'Ciechanów', voivodeship: 'mazowieckie', address: 'ul. Wiklinowa 1, 06-400 Ciechanów', phone: '+48 507 988 962', email: 'kontakt@graw-graf.pl', website: 'https://graw-graf.pl', types: ['offset', 'digital', 'large'], description: 'Banery, tablice PCV, naklejki, druk na folii, nadruki na odzieży, pieczątki' },
  // https://posline.pl/
  { name: 'Posline', city: 'Czosnów', voivodeship: 'mazowieckie', address: 'ul. Polna 7, 05-152 Czosnów', phone: '+48 504 273 909', email: 'biuro@posline.pl', website: 'https://posline.pl', types: ['large'], description: 'Produkcja POSM, ekspozytorów i mebli reklamowych, druk wielkoformatowy' },
  // https://www.etykat.pl/
  { name: 'Etykat', city: 'Dąbrówka', voivodeship: 'mazowieckie', address: 'Trojany 42E, 05-252 Dąbrówka', phone: '+48 501 027 007', email: 'biuro@etykat.pl', website: 'https://www.etykat.pl', types: ['digital', 'labels'], description: 'Cyfrowy druk etykiet samoprzylepnych na arkuszach i rolkach, naklejki, wlepki' },
  // https://hubox.pl/
  { name: 'Hubox', city: 'Falenty Nowe', voivodeship: 'mazowieckie', address: 'ul. Falencka 1A, Falenty Nowe, 05-090 Raszyn', phone: '+48 22 720 61 46', email: 'hubox@home.pl', website: 'https://hubox.pl', types: ['offset'], description: 'Druk offsetowy i usługi introligatorskie' },
  // https://cyfrodrukarnia.pl/
  { name: 'Cyfrodrukarnia', city: 'Gołków', voivodeship: 'mazowieckie', address: 'ul. Zielona 20A, 05-502 Gołków', phone: '+48 793 993 003', email: null, website: 'https://cyfrodrukarnia.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, wycinanie grafik i liter, reklama na pojazdach' },
  // https://www.drukarniasieradzki.pl/
  { name: 'Drukarnia Sieradzki', city: 'Grodzisk Mazowiecki', voivodeship: 'mazowieckie', address: 'ul. gen. G. Orlicz-Dreszera 98, Kozerki, 05-825 Grodzisk Mazowiecki', phone: '+48 22 755 61 74', email: 'zamowienia@drukarniasieradzki.pl', website: 'https://www.drukarniasieradzki.pl', types: ['offset', 'digital', 'online'], description: 'Drukarnia offsetowa i cyfrowa ze sklepem online' },
  // https://wizytowki.tv/
  { name: 'Drukmix', city: 'Grodzisk Mazowiecki', voivodeship: 'mazowieckie', address: null, phone: '+48 602 662 262', email: 'biuro@drukmix.pl', website: 'https://wizytowki.tv', types: ['large'], description: 'Wizytówki, banery, roll-upy, ulotki, kalendarze, ksero A4–A0, projekty graficzne' },
  // https://www.mat-graf.pl/
  { name: 'Mat-Graf', city: 'Grodzisk Mazowiecki', voivodeship: 'mazowieckie', address: 'ul. Nadarzyńska 21, 05-825 Grodzisk Mazowiecki', phone: '+48 697 001 150', email: 'biuro@mat-graf.pl', website: 'https://www.mat-graf.pl', types: ['digital', 'large'], description: 'Wydruki wielkoformatowe, druk cyfrowy, poligrafia, systemy wystawiennicze' },
  // https://colorgrafik.eu/
  { name: 'Color Grafik', city: 'Grójec', voivodeship: 'mazowieckie', address: 'ul. Sybiraków 2/8, 05-600 Grójec', phone: null, email: 'biuro@colorgrafik.eu', website: 'https://colorgrafik.eu', types: ['digital', 'large'], description: 'Druk małych i średnich nakładów, materiały reklamowe i promocyjne' },
  // https://www.drukarniagrojec.pl/
  { name: 'Drukarnia Grójec', city: 'Grójec', voivodeship: 'mazowieckie', address: 'ul. Rabatowa 10, Szczęsna, 05-600 Grójec', phone: '+48 48 332 04 67', email: 'biuro@drukarniagrojec.pl', website: 'https://www.drukarniagrojec.pl', types: ['large'], description: 'Druk wielkoformatowy: banery, billboardy, siatki mesh, folie One Way Vision, druk UV' },
  // https://inferior.pl/
  { name: 'Inferior', city: 'Grójec', voivodeship: 'mazowieckie', address: 'Al. Niepodległości 7, 05-600 Grójec', phone: '+48 48 664 57 31', email: 'drukarnia@inferior.pl', website: 'https://inferior.pl', types: ['offset', 'large'], description: 'Drukarnia offsetowa, druk wielkoformatowy' },
  // https://mddruk.com.pl/
  { name: 'MDDRUK', city: 'Góra Kalwaria', voivodeship: 'mazowieckie', address: 'ul. Adama Asnyka 8, 05-530 Góra Kalwaria', phone: null, email: 'biuro@mddruk.com.pl', website: 'https://mddruk.com.pl', types: ['large', 'labels'], description: 'Pieczątki, druk UV, znakowanie odzieży, szyldy, banery, naklejki' },
  // https://econext.pl/
  { name: 'Econext', city: 'Jatne', voivodeship: 'mazowieckie', address: 'ul. Jana Wilanda 41, 05-430 Jatne', phone: '+48 600 938 038', email: 'biuro@econext.pl', website: 'https://econext.pl', types: ['digital', 'packaging', 'labels'], description: 'Naklejki, materiały reklamowe, opakowania i torby z nadrukiem dla firm' },
  // https://www.agpoligrafia.com.pl/
  { name: 'AG Poligrafia', city: 'Józefów', voivodeship: 'mazowieckie', address: 'ul. Matejki 28A, 05-420 Józefów', phone: '+48 22 789 26 09', email: 'fabrykadruku@agpoligrafia.com.pl', website: 'https://www.agpoligrafia.com.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, usługi poligraficzne od 1 sztuki' },
  // https://etigraf.pl/
  { name: 'Etigraf', city: 'Kobierne', voivodeship: 'mazowieckie', address: 'ul. Trakt Dębski 21, 05-311 Kobierne', phone: null, email: 'biuro@etigraf.pl', website: 'https://etigraf.pl', types: ['digital', 'labels'], description: 'Etykiety samoprzylepne w druku fleksograficznym i cyfrowym' },
  // https://artdruk.com/
  { name: 'ArtDruk', city: 'Kobyłka', voivodeship: 'mazowieckie', address: 'ul. Napoleona 2, 05-230 Kobyłka', phone: '+48 22 786 08 30', email: 'sekretariat@artdruk.com', website: 'https://artdruk.com', types: ['offset', 'books', 'packaging'], description: 'Druk offsetowy, książki i opakowania' },
  // https://think-studio.pl/
  { name: 'XERO Kobyłka', city: 'Kobyłka', voivodeship: 'mazowieckie', address: null, phone: '+48 786 322 693', email: 'biuro@think-studio.pl', website: 'https://think-studio.pl', types: ['digital'], description: 'Druk cyfrowy ulotek, broszur i plakatów, usługi ksero, projekty' },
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
  // https://vikadruk.pl/
  { name: 'Vika Druk', city: 'Marki', voivodeship: 'mazowieckie', address: 'ul. Księżycowa 6, 05-270 Marki', phone: '+48 605 631 167', email: 'biuro@vikadruk.pl', website: 'https://vikadruk.pl', types: ['offset', 'digital', 'labels'], description: 'Druk offsetowy i cyfrowy: wizytówki, kalendarze, ulotki' },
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
  // https://hexan.pl/
  { name: 'Hexan', city: 'Ostrołęka', voivodeship: 'mazowieckie', address: 'ul. Kołobrzeska 11, 07-410 Ostrołęka', phone: '+48 609 123 572', email: 'studio@hexan.pl', website: 'https://hexan.pl', types: ['large'], description: 'Produkcja reklam, druk na szkle i meblach, tablice billboardowe' },
  // https://smartmararts.iwareprint.pl/
  { name: 'Mararts', city: 'Ostrołęka', voivodeship: 'mazowieckie', address: 'ul. Generała Stanisława Sochaczewskiego 6/6, 07-410 Ostrołęka', phone: '+48 532 061 151', email: 'biuro@mararts.pl', website: 'https://smartmararts.iwareprint.pl', types: ['digital', 'large', 'books', 'labels', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, druk cyfrowy i wielkoformatowy' },
  // https://pixelpracowniareklamy.pl/
  { name: 'Pixel Pracownia Reklamy', city: 'Ostrołęka', voivodeship: 'mazowieckie', address: 'ul. Słowackiego 34, 07-417 Ostrołęka', phone: '+48 570 531 637', email: null, website: 'https://pixelpracowniareklamy.pl', types: ['large'], description: 'Reklama wielkoformatowa: banery, wizytówki, litery 3D, kasetony, oklejanie samochodów' },
  // https://ariuh.pl/
  { name: 'ARIUH', city: 'Ostrów Mazowiecka', voivodeship: 'mazowieckie', address: null, phone: '+48 601 734 744', email: 'biuro@ariuh.pl', website: 'https://ariuh.pl', types: ['large'], description: 'Druk wielkoformatowy, grawer, trofea, gadżety reklamowe, studio graficzne' },
  // https://www.ergobtl.pl/
  { name: 'Ergo BTL Printing', city: 'Otrębusy', voivodeship: 'mazowieckie', address: 'ul. Warszawska 45, 05-805 Otrębusy', phone: '+48 22 610 40 66', email: 'office@ergobtl.pl', website: 'https://www.ergobtl.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: książki, czasopisma, katalogi, akcydensy' },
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
  // https://sklep.topcan.pl/
  { name: 'Topcan', city: 'Piaseczno', voivodeship: 'mazowieckie', address: 'ul. Geodetów 180, 05-500 Piaseczno', phone: '+48 530 813 521', email: 'biuro@topcan.pl', website: 'https://sklep.topcan.pl', types: ['digital', 'large', 'online'], description: 'Druk wielkoformatowy: banery, flagi, windery, ścianki wystawiennicze' },
  // https://www.fol-plast.com/
  { name: 'Fol-Plast', city: 'Pilawa', voivodeship: 'mazowieckie', address: 'al. Wyzwolenia 2A, 08-440 Pilawa', phone: '+48 25 685 67 31', email: null, website: 'https://www.fol-plast.com', types: ['packaging'], description: 'Opakowania foliowe i torby PE z nadrukiem fleksograficznym' },
  // https://www.amtex.pl/
  { name: 'Amtex', city: 'Pruszków', voivodeship: 'mazowieckie', address: 'ul. Staszica 1, 05-800 Pruszków', phone: '+48 22 798 21 16', email: null, website: 'https://www.amtex.pl', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy, offsetowy i cyfrowy, plakaty, roll-upy, oklejanie witryn i aut' },
  // https://labelsticker.pl/
  { name: 'Labelsticker', city: 'Pruszków', voivodeship: 'mazowieckie', address: 'ul. Domaniewska 5, 05-800 Pruszków', phone: null, email: 'etykiety@labelsticker.pl', website: 'https://labelsticker.pl', types: ['digital', 'labels'], description: 'Cyfrowy druk etykiet i naklejek samoprzylepnych na papierze i foliach' },
  // https://tonprint.pl/
  { name: 'TON Print', city: 'Pruszków', voivodeship: 'mazowieckie', address: 'ul. Bagnista 25, 05-800 Pruszków', phone: '+48 788 882 888', email: 'biuro@tonprint.pl', website: 'https://tonprint.pl', types: ['offset', 'digital', 'books'], description: 'Druk cyfrowy i offsetowy: książki, albumy, katalogi, broszury, instrukcje' },
  // https://www.rekland.pl/
  { name: 'Rekland', city: 'Pułtusk', voivodeship: 'mazowieckie', address: 'ul. Kościuszki 85, 06-100 Pułtusk', phone: '+48 23 692 59 04', email: null, website: 'https://www.rekland.pl', types: ['large'], description: 'Druk wielkoformatowy, oklejanie pojazdów, poligrafia, pieczątki' },
  // https://airprint.pl/
  { name: 'Airprint', city: 'Płock', voivodeship: 'mazowieckie', address: 'ul. Jachowicza 34A, 09-400 Płock', phone: '+48 24 366 69 10', email: 'zlecenie@airprint.pl', website: 'https://airprint.pl', types: ['digital', 'large'], description: 'Wizytówki, ulotki, druk wielkoformatowy, gadżety reklamowe' },
  // https://drukarniakosmos.pl/
  { name: 'Drukarnia Kosmos', city: 'Płock', voivodeship: 'mazowieckie', address: 'ul. A. Mickiewicza 1A, 09-402 Płock', phone: '+48 608 445 514', email: 'drukarnia@drukarniakosmos.pl', website: 'https://drukarniakosmos.pl', types: ['offset', 'digital', 'large'], description: 'Poligrafia, reklama, gadżety, kalendarze' },
  // https://impresjagraf.pl/
  { name: 'ImpresjaGraf', city: 'Płock', voivodeship: 'mazowieckie', address: 'ul. Jana Kochanowskiego 4, 09-402 Płock', phone: '+48 603 209 356', email: 'grafik@impresjagraf.pl', website: 'https://impresjagraf.pl', types: ['offset', 'digital', 'large'], description: 'Druk banerów, naklejek i fototapet, poligrafia, oklejanie aut i witryn' },
  // https://mixdigital.pl/
  { name: 'MixDigital', city: 'Płock', voivodeship: 'mazowieckie', address: 'ul. Juliusza Słowackiego 4, 09-400 Płock', phone: '+48 509 770 648', email: 'biuro@mixdigital.pl', website: 'https://mixdigital.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy: banery, plandeki, plakaty; ulotki, wizytówki, szyldy' },
  // https://drukarnia-adyton.pl/
  { name: 'Drukarnia Adyton', city: 'Płońsk', voivodeship: 'mazowieckie', address: 'ul. Wyszogrodzka 58, 09-100 Płońsk', phone: '+48 23 662 37 69', email: 'biuro@drukarnia-adyton.pl', website: 'https://drukarnia-adyton.pl', types: ['offset'], description: 'Druk offsetowy, etykiety i opakowania' },
  // https://elanders.pl/
  { name: 'Elanders', city: 'Płońsk', voivodeship: 'mazowieckie', address: 'ul. Mazowiecka 2, 09-100 Płońsk', phone: '+48 23 662 23 16', email: 'zapytanie@elanders.com', website: 'https://elanders.pl', types: ['offset', 'digital', 'books'], description: 'Druk rolowy i arkuszowy: katalogi, czasopisma, instrukcje, książki' },
  // https://www.nowar-graf.pl/
  { name: 'Drukarnia Nowar-Graf', city: 'Radom', voivodeship: 'mazowieckie', address: 'ul. Gajowa 25, 26-600 Radom', phone: '+48 505 022 925', email: null, website: 'https://www.nowar-graf.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i solwentowy, reklama zewnętrzna' },
  // https://vena.radom.pl/
  { name: 'Vena', city: 'Radom', voivodeship: 'mazowieckie', address: 'ul. Bracka 9, 26-600 Radom', phone: '+48 606 601 876', email: 'druk_vena@onet.pl', website: 'https://vena.radom.pl', types: ['offset', 'digital', 'large'], description: 'Reklama zewnętrzna, druk wielkoformatowy, cyfrowy i offsetowy, projektowanie' },
  // https://virgo.net.pl/
  { name: 'Virgo Poligrafia', city: 'Radom', voivodeship: 'mazowieckie', address: 'ul. Św. Wacława 2/6, 26-600 Radom', phone: '+48 48 363 38 44', email: 'biuro@virgo.net.pl', website: 'https://virgo.net.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Opakowania, etykiety, materiały firmowe; druk cyfrowy i offsetowy, uszlachetnienia' },
  // https://zeva.pl/
  { name: 'ZEVA', city: 'Radom', voivodeship: 'mazowieckie', address: 'ul. 25 Czerwca 65, 26-600 Radom', phone: '+48 690 880 011', email: 'biuro@zeva.pl', website: 'https://zeva.pl', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy, cyfrowy i offsetowy, banery, szyldy, litery 3D, oklejanie aut' },
  // https://iddtf.pl/
  { name: 'ID DTF', city: 'Radzymin', voivodeship: 'mazowieckie', address: 'ul. Lecha Falandysza 10/lok. U8, 05-250 Radzymin', phone: '+48 602 340 300', email: 'zamowienia@iddtf.pl', website: 'https://iddtf.pl', types: ['digital', 'online'], description: 'Druk transferów DTF do znakowania odzieży, zamówienia online' },
  // https://www.avatar.pl/
  { name: 'Drukarnia Avatar', city: 'Raszyn', voivodeship: 'mazowieckie', address: 'ul. Olszowa 2a, 05-090 Raszyn', phone: '+48 604 772 078', email: 'avatar@avatar.pl', website: 'https://www.avatar.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy i wielkoformatowy: banery, roll-upy, plakaty, naklejki, etykiety' },
  // https://mikrograf.pl/
  { name: 'Drukarnia Mikrograf', city: 'Raszyn', voivodeship: 'mazowieckie', address: 'ul. Słowikowskiego 29, 05-090 Raszyn', phone: '+48 509 701 070', email: 'biuro@mikrograf.pl', website: 'https://mikrograf.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy z projektem i dostawą' },
  // https://www.elpil.com.pl/
  { name: 'Drukarnia ELPIL', city: 'Siedlce', voivodeship: 'mazowieckie', address: 'ul. Artyleryjska 11, 08-110 Siedlce', phone: '+48 25 643 50 42', email: 'info@elpil.com.pl', website: 'https://www.elpil.com.pl', types: ['digital', 'books'], description: 'Druk cyfrowy książek, oprawa twarda i usługi introligatorskie' },
  // https://iwonex.pl/
  { name: 'Drukarnia Iwonex', city: 'Siedlce', voivodeship: 'mazowieckie', address: 'Ujrzanów 289, 08-110 Siedlce', phone: '+48 25 633 33 10', email: 'biuro@iwonex.pl', website: 'https://iwonex.pl', types: ['offset', 'large'], description: 'Druk offsetowy i wielkoformatowy: kalendarze, katalogi, ulotki, banery, kasetony' },
  // https://www.foldruk.media.pl/
  { name: 'Foldruk', city: 'Siedlce', voivodeship: 'mazowieckie', address: 'ul. Starzyńskiego 10, 08-110 Siedlce', phone: '+48 25 644 18 00', email: 'biuro@foldruk.media.pl', website: 'https://www.foldruk.media.pl', types: ['large', 'packaging'], description: 'Poligrafia, opakowania, reklama wielkoformatowa i gadżety' },
  // https://colorador.pl/
  { name: 'Colorador', city: 'Sochaczew', voivodeship: 'mazowieckie', address: 'ul. Okrzei 17, 96-500 Sochaczew', phone: null, email: 'biuro@colorador.pl', website: 'https://colorador.pl', types: ['digital', 'large'], description: 'Wizytówki, ulotki, kalendarze, katalogi, banery, litery przestrzenne' },
  // https://asprint.pl/
  { name: 'Drukarnia Asprint', city: 'Sochaczew', voivodeship: 'mazowieckie', address: 'Chrzczany 36, 96-500 Sochaczew', phone: '+48 46 861 94 45', email: 'kontakt@asprint.pl', website: 'https://asprint.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy od 1 szt., introligatornia, studio DTP' },
  // https://printandbrand.pl/
  { name: 'Print&Brand', city: 'Sochaczew', voivodeship: 'mazowieckie', address: 'ul. Dolna 7, 96-500 Sochaczew', phone: '+48 732 795 906', email: 'biuro@printandbrand.pl', website: 'https://printandbrand.pl', types: ['large'], description: 'Druk materiałów reklamowych, szybkie wydruki, oklejanie witryn, projekty graficzne' },
  // https://efektdruk.pl/
  { name: 'Efekt Druk', city: 'Sokołów Podlaski', voivodeship: 'mazowieckie', address: 'Tartaczna 4, 08-300 Sokołów Podlaski', phone: '+48 518 940 516', email: 'biuro@efektdruk.pl', website: 'https://efektdruk.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, produkcja reklam' },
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
  // https://atemi.pl/
  { name: 'Atemi', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Kremowa 54, 02-969 Warszawa', phone: '+48 22 651 04 06', email: 'biuro@atemi.pl', website: 'https://atemi.pl', types: ['packaging', 'online'], description: 'Produkcja papierowych toreb reklamowych z nadrukiem' },
  // https://www.banerbunny.pl/
  { name: 'Baner Bunny', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'Józefa Mehoffera 32/37, 03-144 Warszawa', phone: '+48 516 964 323', email: 'biuro@banerbunny.pl', website: 'https://www.banerbunny.pl', types: ['offset', 'digital', 'large'], description: 'Banery, kasetony, roll-upy, ścianki reklamowe; druk cyfrowy i offsetowy' },
  // https://banery24.pl/
  { name: 'Banery24', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Władysława Broniewskiego 37, 01-716 Warszawa', phone: '+48 22 832 24 36', email: 'biuro@banery24.pl', website: 'https://banery24.pl', types: ['large'], description: 'Banery, siatki mesh, folie, plakaty, oklejanie witryn, druk solwentowy' },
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
  // https://druk-4you.pl/
  { name: 'Druk-4You', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Myśliborska 53, 03-185 Warszawa', phone: null, email: 'zlecenia@druk-4you.pl', website: 'https://druk-4you.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy: wizytówki, plakaty, naklejki, roll-upy' },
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
  // https://drukarnia247.pl/
  { name: 'Drukarnia247', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'al. Jana Pawła II 22, 00-133 Warszawa', phone: '+48 48 685 60 77', email: 'bok@drukarnia247.pl', website: 'https://drukarnia247.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, produkcja reklam, zamówienia online' },
  // https://drukpoint.pl/
  { name: 'Drukpoint', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Pańska 98, 00-837 Warszawa', phone: '+48 790 353 510', email: 'info@drukpoint.pl', website: 'https://drukpoint.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i UV, produkcja reklam, loga 3D, oznakowanie firm, oklejanie pojazdów' },
  // https://drukujzsensem.pl/
  { name: 'Drukuj z Sensem', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Wróbla 20b, 02-736 Warszawa', phone: '+48 530 779 937', email: 'kontakt@drukujzsensem.pl', website: 'https://drukujzsensem.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy od 1 szt.: wizytówki, ulotki, katalogi, plakaty, roll-upy, naklejki' },
  // https://www.ekspresowa-drukarnia.pl/
  { name: 'Ekspresowa Drukarnia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Lwowska 12, 00-658 Warszawa', phone: '+48 22 666 15 14', email: 'drukarnia@ekspresowa-drukarnia.pl', website: 'https://www.ekspresowa-drukarnia.pl', types: ['offset', 'digital', 'large', 'books', 'labels'], description: 'Druk cyfrowy i wielkoformatowy: prace dyplomowe, książki, katalogi, etykiety, banery' },
  // https://europrintmedia.com.pl/
  { name: 'EuroPrintMedia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Felińskiego 24, 01-569 Warszawa', phone: '+48 22 732 24 78', email: 'euro@europrintmedia.com.pl', website: 'https://europrintmedia.com.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Poligrafia, pudełka, etykiety, nadruk na płyty CD/DVD, tłoczenie płyt' },
  // https://drukarniaflow.eu/
  { name: 'FLOW Drukarnia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Mokotowska 52A/10, 00-543 Warszawa', phone: '+48 664 903 495', email: 'sklep@drukarniaflow.eu', website: 'https://drukarniaflow.eu', types: ['digital', 'large', 'books', 'labels', 'online'], description: 'Drukarnia cyfrowa online: wizytówki, ulotki, etykiety, plakaty, katalogi, banery' },
  // https://fabrykadruku.pl/
  { name: 'Fabryka Druku', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Zgrupowania AK "Kampinos" 6, 01-943 Warszawa', phone: '+48 22 834 92 66', email: 'fabrykadruku@fabrykadruku.pl', website: 'https://fabrykadruku.pl', types: ['digital'], description: 'Druk cyfrowy niskich nakładów' },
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
  // https://www.kazdyformat.pl/
  { name: 'Każdy Format', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Rolna 191/193, 02-729 Warszawa', phone: '+48 661 661 180', email: null, website: 'https://www.kazdyformat.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, introligatornia' },
  // https://labelstore.pl/
  { name: 'Labelstore', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Palisadowa 20-22, 01-940 Warszawa', phone: '+48 533 413 666', email: 'office@labelstore.pl', website: 'https://labelstore.pl', types: ['digital', 'labels'], description: 'Produkcja etykiet na wymiar dla przemysłu' },
  // https://lotos-poligrafia.com/
  { name: 'Lotos Poligrafia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Wał Miedzeszyński 98, 04-987 Warszawa', phone: '+48 22 872 22 66', email: 'info@lotos-poligrafia.pl', website: 'https://lotos-poligrafia.com', types: ['offset', 'books'], description: 'Druk offsetowy: książki, czasopisma, katalogi, broszury, foldery, kalendarze' },
  // https://magiccopy.pl/
  { name: 'Magic Copy', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Przy Agorze 13, 01-960 Warszawa', phone: '+48 22 403 98 89', email: 'biuro@magiccopy.pl', website: 'https://magiccopy.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i offsetowy, wydruki CAD, banery, ulotki, wizytówki, ksero, pieczątki' },
  // https://mokodruk.waw.pl/
  { name: 'Mokodruk', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Odyńca 71/69, 02-644 Warszawa', phone: '+48 507 133 366', email: 'mokodruk@gmail.com', website: 'https://mokodruk.waw.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy' },
  // https://www.multiprint.pl/
  { name: 'MultiPrint', city: 'Warszawa', voivodeship: 'mazowieckie', address: null, phone: '+48 22 464 87 63', email: 'drukarnia@multiprint.pl', website: 'https://www.multiprint.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i offsetowy, ksero, skanowanie, oprawa prac dyplomowych' },
  // https://muru.pl/
  { name: 'Muru Gumbel', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Żegańska 1, 04-713 Warszawa', phone: '+48 602 282 253', email: null, website: 'https://muru.pl', types: ['offset', 'packaging'], description: 'Druk offsetowy do B1+, uszlachetnianie, kaszerowanie, sztancowanie, opakowania' },
  // https://pm-art-druk.pl/
  { name: 'PM-Art', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Dwernickiego 9, 05-075 Warszawa', phone: '+48 602 268 587', email: 'pm-art@pm-art-druk.pl', website: 'https://pm-art-druk.pl', types: ['large'], description: 'Druk na papierze, PCV i płótnie, plakaty, szyldy, nadruki DTF na odzieży i torbach' },
  // https://packmedia.pl/
  { name: 'Packmedia', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Klukowska 44, 03-892 Warszawa', phone: '+48 507 152 065', email: 'packmedia@packmedia.pl', website: 'https://packmedia.pl', types: ['digital', 'labels'], description: 'Druk etykiet samoprzylepnych na roli, etykiety cyfrowe, naklejki reklamowe' },
  // https://panton.pl/
  { name: 'Panton', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Żeromskiego 4B, 01-861 Warszawa', phone: '+48 22 864 18 00', email: 'biuro@panton.pl', website: 'https://panton.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy: plakaty, fototapety, naklejki, banery, katalogi' },
  // https://remaprint.pl/
  { name: 'RemaPrint', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Meblowa 7 lok. 1, 04-460 Warszawa', phone: null, email: 'remaprint24@gmail.com', website: 'https://remaprint.pl', types: ['digital'], description: 'Nadruki na odzieży: DTF, sitodruk, flex i flock, haft komputerowy' },
  // https://royalprint.com.pl/
  { name: 'Royal Print', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Uniejowska 6/5a, 01-485 Warszawa', phone: '+48 579 724 486', email: 'kontakt@royalprint.com.pl', website: 'https://royalprint.com.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, wydruki CAD, druki samokopiujące, oprawa prac' },
  // https://strefaxero.pl/
  { name: 'Strefa Xero', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Grójecka 76, 02-359 Warszawa', phone: '+48 533 331 590', email: null, website: 'https://strefaxero.pl', types: ['offset', 'digital', 'large', 'books', 'online'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, ulotki, plakaty, katalogi, banery, roll-upy' },
  // https://studiohoryzont.pl/
  { name: 'Studio Horyzont', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Grzybowska 87, 00-844 Warszawa', phone: null, email: 'biuro@studiohoryzont.pl', website: 'https://studiohoryzont.pl', types: ['offset', 'digital', 'large', 'books', 'online'], description: 'Druk kalendarzy, wizytówek, notesów, plakatów i katalogów; zamówienia online' },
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
  // https://www.drukmar.net.pl/
  { name: 'Drukmar', city: 'Wielogóra', voivodeship: 'mazowieckie', address: 'ul. Łąkowa 7, 26-660 Wielogóra', phone: null, email: 'drukmar@drukmar.net.pl', website: 'https://www.drukmar.net.pl', types: ['offset', 'packaging', 'labels'], description: 'Druk etykiet flekso UV i offsetowy, owijki i osłonki dla przemysłu spożywczego' },
  // https://vilpol.pl/
  { name: 'Vilpol', city: 'Wilków Polski', voivodeship: 'mazowieckie', address: 'Wilków Polski 74, 05-155 Leoncin', phone: '+48 600 297 297', email: 'vilpol@vilpol.pl', website: 'https://vilpol.pl', types: ['books', 'packaging'], description: 'Opakowania premium typu rigid box, akcydensy, systemy POS, druk dla wydawnictw' },
  // https://arway.waw.pl/
  { name: 'Arway', city: 'Wołomin', voivodeship: 'mazowieckie', address: 'ul. Kmicica 42, 05-200 Wołomin', phone: '+48 602 576 109', email: 'arway@arway.waw.pl', website: 'https://arway.waw.pl', types: ['offset', 'large', 'books'], description: 'Druk ulotek, plakatów, wizytówek, książek i banerów, tablice reklamowe' },
  // https://ambdesign.com.pl/
  { name: 'Drukarnia Reklamy AMB', city: 'Wyszków', voivodeship: 'mazowieckie', address: null, phone: '+48 508 666 949', email: 'kontakt@ambdesign.com.pl', website: 'https://ambdesign.com.pl', types: ['large'], description: 'Oklejanie aut, szyldy, kasetony, banery, gadżety, odzież z logo, kalendarze' },
  // https://casparus.pl/
  { name: 'Casparus', city: 'Ząbki', voivodeship: 'mazowieckie', address: 'ul. Orla 8/74, 05-091 Ząbki', phone: '+48 22 119 98 00', email: 'biuro@casparus.pl', website: 'https://casparus.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, ksero, wizytówki, ulotki, pieczątki, wydruki solwentowe' },
  // https://siemieniak.pl/
  { name: 'Drukarnia Siemieniak', city: 'Ząbki', voivodeship: 'mazowieckie', address: null, phone: '+48 22 781 51 02', email: 'biuro@siemieniak.pl', website: 'https://siemieniak.pl', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: książki, druki reklamowe, ulotki, foldery' },
  // https://ldprint.pl/
  { name: 'LD Print', city: 'Ząbki', voivodeship: 'mazowieckie', address: 'ul. Piłsudskiego 148, 05-091 Ząbki', phone: '+48 22 820 70 01', email: 'biuro@ldprint.pl', website: 'https://ldprint.pl', types: ['large'], description: 'Druk wielkoformatowy, kasetony, neony LED, litery 3D, szyldy' },
  // https://pudmax.pl/
  { name: 'Pudmax', city: 'Łazy', voivodeship: 'mazowieckie', address: 'al. Krakowska 184C, 05-552 Łazy', phone: '+48 727 777 724', email: 'kontakt@pudmax.pl', website: 'https://pudmax.pl', types: ['packaging', 'labels'], description: 'Produkcja opakowań kartonowych i tekturowych oraz etykiet' },
  // https://drukarnia-kontakt.pl/
  { name: 'Drukarnia Kontakt', city: 'Łomianki', voivodeship: 'mazowieckie', address: 'ul. Gospodarcza 5a, 05-092 Łomianki', phone: '+48 604 057 895', email: 'biuro@drukarnia-kontakt.pl', website: 'https://drukarnia-kontakt.pl', types: ['offset', 'packaging'], description: 'Druk offsetowy: ulotki, katalogi, plakaty, opakowania papierowe' },
  // https://www.drukarnia-suchecki.pl/
  { name: 'Drukarnia Suchecki', city: 'Łomianki', voivodeship: 'mazowieckie', address: 'ul. Tadeusza Kościuszki 5, 05-092 Łomianki', phone: '+48 22 751 10 46', email: 'info@drukarnia-suchecki.pl', website: 'https://www.drukarnia-suchecki.pl', types: ['offset', 'digital', 'packaging', 'labels', 'online'], description: 'Druk offsetowy i cyfrowy: ulotki, wizytówki, kalendarze, katalogi, opakowania, hologramy' },
  // https://www.printpoint.net.pl/
  { name: 'PrintPoint', city: 'Łomianki', voivodeship: 'mazowieckie', address: 'ul. Rolnicza 21, 05-092 Łomianki', phone: '+48 604 416 343', email: 'biuro@printpoint.com.pl', website: 'https://www.printpoint.net.pl', types: ['digital'], description: 'Druk cyfrowy i projektowanie: wizytówki, ulotki, plakaty, kalendarze' },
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
  // https://bbzpolska.pl/
  { name: 'BBZ Polska', city: 'Kraków', voivodeship: 'małopolskie', address: null, phone: '+48 12 349 05 59', email: 'starowislna@bbzpolska.pl', website: 'https://bbzpolska.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, plotowanie CAD, skanowanie, pieczątki, grawer, wydruk zdjęć' },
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
  // https://drukuvkrakow.pl/
  { name: 'Druk UV Kraków', city: 'Kraków', voivodeship: 'małopolskie', address: null, phone: '+48 500 706 655', email: 'info@reklamawadowice.pl', website: 'https://drukuvkrakow.pl', types: ['digital', 'large'], description: 'Cyfrowy druk UV wielkoformatowy do 305x250 cm, frezowanie CNC' },
  // https://anczyca.pl/
  { name: 'Drukarnia Anczyca', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Nad Drwiną 10, 30-741 Kraków', phone: '+48 517 052 934', email: 'dw@drukarnia-anczyca.com.pl', website: 'https://anczyca.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: książki i akcydensy' },
  // https://drukarniabeltrani.pl/
  { name: 'Drukarnia Beltrani', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Ciepłownicza 29, 31-574 Kraków', phone: '+48 503 183 600', email: 'zapytania@drukarniabeltrani.pl', website: 'https://drukarniabeltrani.pl', types: ['offset', 'books'], description: 'Druk offsetowy katalogów, książek i broszur w różnych oprawach' },
  // https://cyfra7.com/
  { name: 'Drukarnia CYFRA7', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Straszewskiego 1/2, 31-101 Kraków', phone: '+48 12 292 72 98', email: 'cyfra@cyfra7.com', website: 'https://cyfra7.com', types: ['offset', 'digital', 'large'], description: 'Druk arkuszowy i wielkoformatowy, introligatornia' },
  // https://www.gama.krakow.pl/
  { name: 'Drukarnia Cyfrowa Gama', city: 'Kraków', voivodeship: 'małopolskie', address: 'al. Bora-Komorowskiego 41, 31-876 Kraków', phone: null, email: 'serenada@gama.krakow.pl', website: 'https://www.gama.krakow.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy i wielkoformatowy: wizytówki, ulotki, broszury, plakaty, wydruki CAD, banery' },
  // https://www.drs-krakow.pl/
  { name: 'Drukarnia DRS', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Wielicka 44B, 30-552 Kraków', phone: '+48 660 499 754', email: 'firma.drs@op.pl', website: 'https://www.drs-krakow.pl', types: ['digital', 'packaging'], description: 'Druk podkładek i zawieszek, opakowania; sztancowanie, foliowanie, lakierowanie' },
  // https://www.dagradruk.pl/
  { name: 'Drukarnia Dagra', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Lazurowa 1, 31-343 Kraków', phone: '+48 12 635 17 79', email: null, website: 'https://www.dagradruk.pl', types: ['offset', 'digital'], description: 'Druk cyfrowy i offsetowy: materiały reklamowe, ulotki, wizytówki; introligatornia' },
  // https://drukgamma.pl/
  { name: 'Drukarnia Gamma', city: 'Kraków', voivodeship: 'małopolskie', address: 'Plac Lasoty 8, 30-539 Kraków', phone: '+48 12 423 54 73', email: 'biuro@drukgamma.pl', website: 'https://drukgamma.pl', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy, UV i offsetowy: plakaty, wizytówki, ulotki, etykiety, opakowania płyt CD' },
  // https://www.gomeo.com.pl/kontakt
  { name: 'Drukarnia Gomeo', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Na Zakolu Wisły 12A, 30-729 Kraków', phone: '+48 12 340 47 30', email: 'biuro@gomeo.com.pl', website: 'https://www.gomeo.com.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy; zamówienia przez sklep internetowy' },
  // https://drukarnia-krakowska.pl/
  { name: 'Drukarnia Krakowska', city: 'Kraków', voivodeship: 'małopolskie', address: null, phone: '+48 507 080 998', email: 'biuro@drukarnia-krakowska.pl', website: 'https://drukarnia-krakowska.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: ulotki, plakaty, wizytówki, roll-upy, katalogi' },
  // https://drukarnialegra.pl/
  { name: 'Drukarnia Legra', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Albatrosów 10C, 30-716 Kraków', phone: '+48 12 653 06 03', email: null, website: 'https://drukarnialegra.pl', types: ['offset', 'digital', 'books'], description: 'Kalendarze książkowe, notesy, książki, katalogi, broszury; druk offsetowy i cyfrowy' },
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
  // https://kandk.com.pl/
  { name: 'K&K Drukarnia', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Konstantego Brandla 1, 30-732 Kraków', phone: '+48 509 845 601', email: 'biuro@kandk.com.pl', website: 'https://kandk.com.pl', types: ['offset', 'digital', 'books'], description: 'Druk cyfrowy: książki od 1 egz., foldery, albumy, ulotki, plakaty, wizytówki' },
  // https://kanondruk.pl/
  { name: 'Kanon', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Ks. Stefana Pawlickiego 6, 30-320 Kraków', phone: '+48 501 531 050', email: 'biuro@kanondruk.pl', website: 'https://kanondruk.pl', types: ['offset', 'packaging'], description: 'Druk offsetowy opakowań, sztancowanie i klejenie; ulotki, plakaty' },
  // https://lobos.promo/
  { name: 'Lobos Promo', city: 'Kraków', voivodeship: 'małopolskie', address: 'al. Powstania Warszawskiego 15, 31-539 Kraków', phone: '+48 503 198 917', email: 'promo@lobos.pl', website: 'https://lobos.promo', types: ['offset', 'digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: wizytówki, ulotki, katalogi, plakaty, banery' },
  // https://mixim.pl/
  { name: 'Mixim', city: 'Kraków', voivodeship: 'małopolskie', address: 'al. 29 Listopada 75/1, 31-425 Kraków', phone: '+48 505 811 721', email: 'info@mixim.pl', website: 'https://mixim.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i UV, karty plastikowe, naklejki, ksero, pieczątki' },
  // https://www.multigraf.com.pl/
  { name: 'Multigraf', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Bagrowa 9, 30-733 Kraków', phone: '+48 12 429 30 04', email: 'biuro@multigraf.com.pl', website: 'https://www.multigraf.com.pl', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Druk offsetowy B1+ i cyfrowy: plakaty, ulotki, opakowania, broszury, książki, naklejki' },
  // https://novum.krakow.pl/
  { name: 'Novum', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Krowoderska 66 lok. 8, 31-158 Kraków', phone: '+48 12 633 35 53', email: 'novum@novum.krakow.pl', website: 'https://novum.krakow.pl', types: ['digital', 'large', 'books'], description: 'Druk cyfrowy: książki, wydawnictwa, menu, banery, roll-upy, tablice PCV' },
  // https://www.okejdruk.pl/
  { name: 'OkejDRUK', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Balicka 18C, 30-149 Kraków', phone: '+48 782 606 789', email: 'druk@okejdruk.pl', website: 'https://www.okejdruk.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy, wizytówki, naklejki i etykiety, nadruki na kubkach i koszulkach' },
  // https://pspstudio.pl/
  { name: 'PSP Studio', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Fiołkowa 7, 31-457 Kraków', phone: '+48 725 552 577', email: 'pspstudioreklamy@gmail.com', website: 'https://pspstudio.pl', types: ['offset', 'digital', 'large'], description: 'Poligrafia i reklama: druk cyfrowy i wielkoformatowy, banery, tablice, naklejki' },
  // https://ptprint.pl/
  { name: 'Ptprint', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Karmelicka 21, 31-131 Kraków', phone: '+48 513 170 370', email: 'druk@ptprint.pl', website: 'https://ptprint.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, ksero, skanowanie, druk i oprawa prac' },
  // https://ulotki.pl/
  { name: 'Ulotki.pl', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Biskupińska 21, 30-732 Kraków', phone: '+48 12 415 15 16', email: 'bok@ulotki.pl', website: 'https://ulotki.pl', types: ['online'], description: 'Drukarnia internetowa: ulotki i druki reklamowe, druk ekspresowy w 24h' },
  // https://drukarnia.uek.krakow.pl/
  { name: 'Zakład Poligraficzny UEK', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Rakowicka 27, 31-510 Kraków', phone: '+48 12 293 57 14', email: 'drukarnia@uek.krakow.pl', website: 'https://drukarnia.uek.krakow.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy, zakład poligraficzny Uniwersytetu Ekonomicznego w Krakowie' },
  // https://zebradruk.pl/
  { name: 'Zebra Druk', city: 'Kraków', voivodeship: 'małopolskie', address: null, phone: '+48 537 170 937', email: null, website: 'https://zebradruk.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy, naklejki, etykiety na rolce, wielki format, odzież z nadrukiem, ksero' },
  // https://etygrafika.pl/
  { name: 'Etygrafika', city: 'Krzywaczka', voivodeship: 'małopolskie', address: 'Krzywaczka 412, 32-442 Krzywaczka', phone: '+48 12 383 48 96', email: 'biuro@etygrafika.pl', website: 'https://etygrafika.pl', types: ['labels'], description: 'Produkcja etykiet na opakowania' },
  // https://efmedia.pl/
  { name: 'eFmedia', city: 'Kęty', voivodeship: 'małopolskie', address: 'ul. Krakowska 96a, 32-650 Kęty', phone: '+48 510 815 291', email: 'biuro@efmedia.pl', website: 'https://efmedia.pl', types: ['large'], description: 'Wizytówki, ulotki, plakaty, teczki, banery, katalogi, kalendarze' },
  // https://www.mm.limanowa.pl/
  { name: 'MM Reklama & Drukarnia', city: 'Limanowa', voivodeship: 'małopolskie', address: 'ul. Leśna 4, 34-600 Limanowa', phone: '+48 18 337 01 11', email: 'mm@mm.limanowa.pl', website: 'https://www.mm.limanowa.pl', types: ['offset', 'digital', 'large'], description: 'Druk ulotek, wizytówek, plakatów, banerów i innych materiałów reklamowych' },
  // https://www.dkh.com.pl/kontakt
  { name: 'Drukarnia Know-How', city: 'Modlnica', voivodeship: 'małopolskie', address: 'ul. Podchruście 17, 32-085 Modlnica', phone: '+48 12 622 85 60', email: null, website: 'https://www.dkh.com.pl', types: ['offset', 'books', 'packaging'], description: 'Druk offsetowy: katalogi, książki, czasopisma, akcydensy, opakowania kartonowe' },
  // https://drukujdobrze.pl/
  { name: 'DrukujDobrze', city: 'Niepołomice', voivodeship: 'małopolskie', address: 'ul. Na Grobli 2a, 32-005 Niepołomice', phone: '+48 500 059 505', email: 'biuro@drukujdobrze.pl', website: 'https://drukujdobrze.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, etykiety, naklejki, materiały reklamowe' },
  // https://www.bma.net.pl/
  { name: 'BMA Studio Reklamy', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Generała Józefa Bema 28, 33-300 Nowy Sącz', phone: '+48 607 522 567', email: 'biuro_bma@op.pl', website: 'https://www.bma.net.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, naklejki i etykiety, gadżety z nadrukiem UV' },
  // https://diagramdruk.pl/
  { name: 'Drukarnia Diagram Druk', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Jagiellońska 46, 33-300 Nowy Sącz', phone: '+48 18 414 95 38', email: 'biuro@diagramdruk.pl', website: 'https://diagramdruk.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy: kalendarze trójdzielne, wizytówki, ulotki, zaproszenia' },
  // https://drukarnialogos.pl/
  { name: 'Drukarnia Logos', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Tarnowska 32, 33-300 Nowy Sącz', phone: '+48 510 660 601', email: 'ptrzop.logos@gmail.com', website: 'https://drukarnialogos.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy dla firm: wizytówki, ulotki, broszury, naklejki' },
  // https://www.solut.com.pl/
  { name: 'Drukarnia Solut', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Wiśniowieckiego 114, 33-300 Nowy Sącz', phone: '+48 507 229 508', email: 'biuro@solut.com.pl', website: 'https://www.solut.com.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: ulotki, katalogi, kalendarze, opakowania, etykiety' },
  // https://flexergis.eu/
  { name: 'Flexergis', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Elektrodowa 45C, 33-300 Nowy Sącz', phone: null, email: 'flexo@flexergis.eu', website: 'https://flexergis.eu', types: ['offset', 'packaging', 'labels'], description: 'Druk fleksograficzny opakowań giętkich i etykiet' },
  // https://agencjareklamowa.biz/
  { name: 'Koncept ART', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Emilii Plater 18, 33-300 Nowy Sącz', phone: '+48 504 796 663', email: 'info@agencjareklamowa.biz', website: 'https://agencjareklamowa.biz', types: ['large'], description: 'Druk wielkoformatowy, nadruki na odzieży, gadżety z logo, reklama świetlna' },
  // https://www.malapoligrafia.pl/
  { name: 'Mała Poligrafia', city: 'Nowy Sącz', voivodeship: 'małopolskie', address: 'ul. Węgierska 18b, 33-300 Nowy Sącz', phone: '+48 600 355 030', email: 'drukarnia@malapoligrafia.pl', website: 'https://www.malapoligrafia.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy dla firm i klientów indywidualnych' },
  // https://www.drukarniadruczek.pl/
  { name: 'Drukarnia Druczek', city: 'Nowy Targ', voivodeship: 'małopolskie', address: 'Pl. Słowackiego 17, 34-400 Nowy Targ', phone: '+48 18 264 61 52', email: 'biuro@drukarniadruczek.pl', website: 'https://www.drukarniadruczek.pl', types: ['large'], description: 'Wizytówki, ulotki, plakaty, banery, pieczątki, ksero i wydruki' },
  // https://www.drukcyfra.com/
  { name: 'IT Studio', city: 'Nowy Targ', voivodeship: 'małopolskie', address: 'ul. Podtatrzańska 28, 34-400 Nowy Targ', phone: '+48 605 951 058', email: 'druk@drukcyfra.com', website: 'https://www.drukcyfra.com', types: ['offset', 'digital'], description: 'Druk cyfrowy i offsetowy: ulotki, plakaty, zaproszenia, wizytówki, dyplomy, katalogi' },
  // https://druk24.net/
  { name: 'druk24.net', city: 'Nowy Targ', voivodeship: 'małopolskie', address: 'ul. Rynek 14, 34-400 Nowy Targ', phone: null, email: 'biuro@druk24.net', website: 'https://druk24.net', types: ['offset', 'large'], description: 'Druk wielkoformatowy i offsetowy, reklama zewnętrzna' },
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
  // https://pd-print.pl/
  { name: 'PDprint', city: 'Rabka-Zdrój', voivodeship: 'małopolskie', address: 'ul. Rynek 26a, 34-700 Rabka-Zdrój', phone: '+48 506 506 994', email: 'biuro@pd-print.pl', website: 'https://pd-print.pl', types: ['large'], description: 'Druk wielkoformatowy, wizytówki, ulotki, plakaty, naklejki, kalendarze, gadżety' },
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
  // https://opakoflex.pl/
  { name: 'Opakoflex', city: 'Wola Batorska', voivodeship: 'małopolskie', address: 'Wola Batorska 461, 32-007 Zabierzów Bocheński', phone: '+48 502 411 236', email: 'biuro@opakoflex.pl', website: 'https://opakoflex.pl', types: ['packaging'], description: 'Druk na opakowaniach foliowych: worki na pieczywo, worki foliowe, folie w roli' },
  // https://cdgraf.pl/kontakt/
  { name: 'Centrum Druku GRAF', city: 'Węgrzce', voivodeship: 'małopolskie', address: 'ul. Zapole 4, 32-086 Węgrzce', phone: '+48 12 285 74 99', email: 'biuro@cdgraf.pl', website: 'https://cdgraf.pl', types: ['offset', 'books'], description: 'Druk offsetowy: książki, albumy, czasopisma, katalogi, broszury, kalendarze' },
  // https://euroart.pl/
  { name: 'Euro-Art', city: 'Węgrzce', voivodeship: 'małopolskie', address: 'ul. Warszawska 7a, 32-086 Węgrzce', phone: '+48 600 981 905', email: 'biuro@euroart.pl', website: 'https://euroart.pl', types: ['large'], description: 'Druk wielkoformatowy, oznakowanie firm, reklama na samochodach, montaż reklam' },
  // https://www.camell.pl/
  { name: 'Drukarnia Camell', city: 'Brzeg', voivodeship: 'opolskie', address: 'Grobli 5, 49-300 Brzeg', phone: '+48 77 416 14 15', email: 'drukarnia@camell.pl', website: 'https://www.camell.pl', types: ['packaging', 'labels'], description: 'Opakowania i etykiety dla przemysłu spożywczego i chemicznego' },
  // https://gaba.net.pl/
  { name: 'GABA Reklama', city: 'Brzeg', voivodeship: 'opolskie', address: 'ul. Jana Pawła II 2, 49-300 Brzeg', phone: '+48 509 629 611', email: 'gaba.reklama@gmail.com', website: 'https://gaba.net.pl', types: ['digital', 'large'], description: 'Wydruki cyfrowe i wielkoformatowe, gadżety i odzież reklamowa' },
  // https://archiq.com.pl/
  { name: 'Archiq', city: 'Kluczbork', voivodeship: 'opolskie', address: 'ul. Piłsudskiego 4a, 46-200 Kluczbork', phone: '+48 606 437 913', email: 'kontakt@archiq.com.pl', website: 'https://archiq.com.pl', types: ['large'], description: 'Druk fotograficzny i wielkoformatowy, banery, projektowanie graficzne' },
  // https://e-fotodruk.pl/
  { name: 'Drukarnia Fotodruk', city: 'Krapkowice', voivodeship: 'opolskie', address: 'ul. Opolska 79A, 47-300 Krapkowice', phone: '+48 77 446 76 60', email: 'drukarnia@e-fotodruk.pl', website: 'https://e-fotodruk.pl', types: ['offset', 'large', 'online'], description: 'Druk wielkoformatowy: banery, szyldy, fototapety, oklejanie samochodów' },
  // https://sady.net.pl/
  { name: 'Drukarnia Sady', city: 'Krapkowice', voivodeship: 'opolskie', address: 'os. Sady 2, 47-303 Krapkowice', phone: '+48 77 466 70 24', email: 'drukarnia@sady.net.pl', website: 'https://sady.net.pl', types: ['large'], description: 'Usługi poligraficzne, oklejanie samochodów firmowych' },
  // https://gbdruk.com.pl/
  { name: 'GB Druk', city: 'Kędzierzyn-Koźle', voivodeship: 'opolskie', address: 'ul. Nowowiejska 35 A, 47-225 Kędzierzyn-Koźle', phone: '+48 693 462 589', email: 'info@gbdruk.com.pl', website: 'https://gbdruk.com.pl', types: ['offset', 'digital', 'labels'], description: 'Druk fleksograficzny, offsetowy i cyfrowy, etykiety' },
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
  // https://dal.opole.pl/
  { name: 'DAL', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Kościuszki 19/1A, 45-062 Opole', phone: '+48 606 659 344', email: 'dal@dal.opole.pl', website: 'https://dal.opole.pl', types: ['large'], description: 'Pieczątki, wizytówki, ulotki, zaproszenia ślubne, reklama' },
  // https://drukxpert.pl/
  { name: 'DrukXpert', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Głogowska 41/37, 45-315 Opole', phone: '+48 660 735 401', email: 'biuro@drukxpert.pl', website: 'https://drukxpert.pl', types: ['offset', 'large', 'online'], description: 'Drukarnia online: wizytówki, ulotki, katalogi, instrukcje, reklama motoryzacyjna' },
  // https://druk-smolarski.pl/
  { name: 'Drukarnia Smolarski', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Sandomierska 1, 45-326 Opole', phone: null, email: 'drukarnia@druk-smolarski.pl', website: 'https://druk-smolarski.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, mapy, plakaty, introligatornia, druk 3D' },
  // https://eurocent.opole.pl/
  { name: 'Eurocent', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Luboszycka 34, 45-215 Opole', phone: '+48 77 441 07 77', email: 'biuro@eurocent.opole.pl', website: 'https://eurocent.opole.pl', types: ['offset', 'digital', 'large'], description: 'Drukarnia i agencja reklamowa: materiały reklamowe, druk wielkoformatowy' },
  // https://lrps.pl/
  { name: 'LR Print Solutions', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Michała Korneckiego 99B, 45-109 Opole', phone: '+48 794 226 161', email: 'biuro@lrps.pl', website: 'https://lrps.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk wielkoformatowy: banery, naklejki, etykiety, wydruki na folii, ulotki' },
  // https://opolgraf.com.pl/kontakt/
  { name: 'Opolgraf', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Niedziałkowskiego 8-12, 45-085 Opole', phone: '+48 77 454 52 44', email: null, website: 'https://opolgraf.com.pl', types: ['offset', 'books'], description: 'Drukarnia dziełowa: książki w oprawie miękkiej i twardej, czasopisma, akcydensy' },
  // https://printterminal.opole.pl/
  { name: 'Print Terminal', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Ozimska 40/310, 45-058 Opole', phone: '+48 77 453 22 67', email: 'info@printterminal.opole.pl', website: 'https://printterminal.opole.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, projekty graficzne, gadżety reklamowe' },
  // https://www.wideprint.pl/kontakt/
  { name: 'WidePrint', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Borysławska 2, 45-316 Opole', phone: '+48 77 541 84 45', email: 'biuro@wideprint.pl', website: 'https://www.wideprint.pl', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy, offsetowy i cyfrowy: banery, siatki, folie, ulotki, katalogi' },
  // https://fastprint24.pl/
  { name: 'FastPrint', city: 'Otmuchów', voivodeship: 'opolskie', address: 'ul. Orkana 4A, 48-385 Otmuchów', phone: '+48 727 588 206', email: 'biuro@fastprint24.pl', website: 'https://fastprint24.pl', types: ['large'], description: 'Druk reklamowy od wizytówek po wielki format i billboardy' },
  // https://drukprudnik.pl/
  { name: 'drukprudnik.pl', city: 'Prudnik', voivodeship: 'opolskie', address: 'ul. Słowicza 2a, 48-200 Prudnik', phone: '+48 77 543 25 55', email: 'zamowienia@drukprudnik.pl', website: 'https://drukprudnik.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Etykiety, materiały reklamowe i wydruki wielkoformatowe dla firm' },
  // https://drukarnia29.pl/
  { name: 'Drukarnia29', city: 'Strzelce Opolskie', voivodeship: 'opolskie', address: null, phone: '+48 720 029 029', email: 'biuro@drukarnia29.pl', website: 'https://drukarnia29.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy' },
  // https://www.drukarnia-triada.pl/
  { name: 'Drukarnia Triada', city: 'Boguchwała', voivodeship: 'podkarpackie', address: 'ul. Kolejowa 15, 36-040 Boguchwała', phone: '+48 604 469 611', email: null, website: 'https://www.drukarnia-triada.pl', types: ['offset', 'digital', 'labels'], description: 'Druk offsetowy i cyfrowy: etykiety, katalogi, gazetki, kalendarze, wizytówki, ulotki' },
  // https://www.drukmillenium.pl/
  { name: 'Drukarnia Millenium', city: 'Dębica', voivodeship: 'podkarpackie', address: 'ul. Transportowców 18, 39-200 Dębica', phone: '+48 14 681 78 17', email: 'sekretariat@drukm.pl', website: 'https://www.drukmillenium.pl', types: ['offset', 'packaging', 'labels'], description: 'Druk fleksograficzny i offsetowy UV: opakowania kartonowe, etykiety' },
  // https://offsetdruk.com.pl/
  { name: 'Offset Druk', city: 'Głogów Małopolski', voivodeship: 'podkarpackie', address: 'ul. Św. Maksymiliana Kolbego 16, 36-060 Głogów Małopolski', phone: '+48 17 772 57 77', email: 'biuro@offsetdruk.pl', website: 'https://offsetdruk.com.pl', types: ['offset', 'packaging'], description: 'Druk offsetowy: katalogi, broszury, kalendarze, ulotki, opakowania' },
  // https://flexodruk.com/
  { name: 'Flexodruk', city: 'Jasło', voivodeship: 'podkarpackie', address: 'ul. Towarowa 27b, 38-200 Jasło', phone: '+48 13 446 87 80', email: 'flexodruk@flexodruk.com', website: 'https://flexodruk.com', types: ['labels'], description: 'Etykiety fleksograficzne, owijki, etykiety wielowarstwowe, sitodruk' },
  // https://drukarnia.geokart.com.pl/kontakt/
  { name: 'Drukarnia Geokart-International', city: 'Krasne', voivodeship: 'podkarpackie', address: 'Krasne 178A, 36-007 Krasne', phone: '+48 607 642 693', email: 'drukarnia@geokart.com.pl', website: 'https://drukarnia.geokart.com.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: mapy, książki, albumy, czasopisma, katalogi, kalendarze' },
  // https://hedom.pl/
  { name: 'Hedom', city: 'Krosno', voivodeship: 'podkarpackie', address: 'ul. Kletówki 54A, 38-400 Krosno', phone: '+48 13 432 02 02', email: 'biuro@hedom.pl', website: 'https://hedom.pl', types: ['offset', 'digital', 'books', 'packaging'], description: 'Druk opakowań, toreb, kalendarzy, książek, katalogów i ulotek' },
  // https://focusgraf.pl/
  { name: 'Focus Graf', city: 'Przemyśl', voivodeship: 'podkarpackie', address: 'ul. Jasińskiego 32, 37-700 Przemyśl', phone: '+48 16 677 40 30', email: 'biuro@focusgraf.pl', website: 'https://focusgraf.pl', types: ['large'], description: 'Agencja reklamowa z drukarnią: druk, oklejanie samochodów, gadżety, wycinanie laserowe' },
  // https://www.sanset.pl/
  { name: 'Sanset', city: 'Przemyśl', voivodeship: 'podkarpackie', address: 'ul. Bakończycka 7, 37-700 Przemyśl', phone: '+48 663 058 828', email: 'bok@sanset.pl', website: 'https://www.sanset.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia internetowa: druk wielkoformatowy, cyfrowy i offsetowy, banery, ulotki' },
  // https://banery-druk.pl/
  { name: 'Banery-druk.pl', city: 'Pustków', voivodeship: 'podkarpackie', address: 'Pustków 275, 39-205 Pustków', phone: '+48 607 281 104', email: 'info@banery-druk.pl', website: 'https://banery-druk.pl', types: ['digital', 'large', 'online'], description: 'Banery reklamowe, siatki mesh, banery ekologiczne, druk na tekstyliach' },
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
  // https://aldadruk.pl/
  { name: 'Aldadruk', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Świętojańska 21, 15-277 Białystok', phone: '+48 85 740 34 34', email: 'biuro@aldadruk.pl', website: 'https://aldadruk.pl', types: ['digital', 'large', 'online'], description: 'Cyfrowa drukarnia online: ulotki, plakaty, wizytówki, kalendarze, banery' },
  // https://alfadruk24.pl/
  { name: 'AlfaDruk24', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Warszawska 21 lok. 11, 15-062 Białystok', phone: '+48 504 987 610', email: 'biuro@alfadruk24.pl', website: 'https://alfadruk24.pl', types: ['digital'], description: 'Druk cyfrowy, ksero, zdjęcia do dokumentów, materiały reklamowe' },
  // https://all-druk.pl/kontakt
  { name: 'All-Druk', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Gen. W. Andersa 38, 15-113 Białystok', phone: '+48 85 732 19 30', email: 'druk@all-druk.pl', website: 'https://all-druk.pl', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Druk cyfrowy i offsetowy: książki, katalogi, kalendarze, etykiety, opakowania kartonowe' },
  // https://andyprint.pl/
  { name: 'Andy Print', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Wiewiórcza 66, 15-535 Białystok', phone: '+48 604 783 880', email: 'biuroandyprint@gmail.com', website: 'https://andyprint.pl', types: ['packaging', 'labels'], description: 'Druk fleksograficzny etykiet i opakowań' },
  // https://www.barwa.pl/
  { name: 'Barwa', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. gen. G. S. Pattona 12, 15-688 Białystok', phone: null, email: 'barwa@barwa.pl', website: 'https://www.barwa.pl', types: ['digital', 'labels', 'online'], description: 'Druk cyfrowy online: wizytówki, ulotki, plakaty, naklejki, etykiety, kalendarze' },
  // https://www.bzgraf.pl/kontakt/
  { name: 'Białostockie Zakłady Graficzne (BZGraf)', city: 'Białystok', voivodeship: 'podlaskie', address: 'Aleja 1000-lecia Państwa Polskiego 2, 15-111 Białystok', phone: '+48 85 675 29 06', email: 'dyrekcja@bzgraf.pl', website: 'https://www.bzgraf.pl', types: ['offset', 'books'], description: 'Druk offsetowy i oprawa książek: oprawa twarda, miękka i zintegrowana' },
  // https://www.futura.pl/
  { name: 'Centrum Druku Futura', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Legionowa 28 lok. 008, 15-281 Białystok', phone: '+48 721 207 721', email: 'biuro@futura.pl', website: 'https://www.futura.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy wizytówek i ulotek, wielki format, odbitki zdjęć' },
  // https://cyfrowybialystok.pl/
  { name: 'Cyfrowy Białystok', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. 42 Pułku Piechoty 78, 15-181 Białystok', phone: '+48 508 282 933', email: 'sklep@cyfrowybialystok.pl', website: 'https://cyfrowybialystok.pl', types: ['digital', 'large', 'online'], description: 'Drukarnia internetowa: druk cyfrowy i wielkoformatowy, wizytówki, plakaty' },
  // https://www.druk.net.pl/
  { name: 'D3 Studio', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Króla Zygmunta Augusta 24/1, 15-136 Białystok', phone: '+48 85 663 06 80', email: 'operator@druk.net.pl', website: 'https://www.druk.net.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Druk cyfrowy: wizytówki, ulotki, etykiety, druk na papierach ozdobnych' },
  // https://www.jantom.net/
  { name: 'Drukarnia Jantom', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Marczukowska 6, 15-724 Białystok', phone: '+48 728 919 783', email: null, website: 'https://www.jantom.net', types: ['large'], description: 'Druk wielkoformatowy: banery, folie, tablice reklamowe' },
  // https://globartprint.bialystok.pl/
  { name: 'Globart Print', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Ciołkowskiego 88H, 15-545 Białystok', phone: '+48 85 653 07 00', email: 'sekretariat@globartprint.pl', website: 'https://globartprint.bialystok.pl', types: ['large'], description: 'Druk wielkoformatowy: banery, siatki mesh, nadruk na tekstyliach' },
  // https://interdruk.pl/kontakt
  { name: 'Inter Druk', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Dolistowska 5, 15-197 Białystok', phone: '+48 85 676 99 40', email: null, website: 'https://interdruk.pl', types: ['offset', 'digital', 'large', 'packaging'], description: 'Druk offsetowy opakowań: kosmetyczne, spożywcze, farmaceutyczne; displaye i standy' },
  // https://www.neoprint.pl/
  { name: 'Neoprint', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Krakowska 17, 15-875 Białystok', phone: null, email: 'info@neoprint.pl', website: 'https://www.neoprint.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, oprawa prac, laminowanie, bindowanie, skanowanie' },
  // https://propagator.pl/
  { name: 'Propagator', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Sitarska 23, 15-850 Białystok', phone: '+48 85 652 57 49', email: 'biuro@propagator.pl', website: 'https://propagator.pl', types: ['digital'], description: 'Sitodruk, nadruki na odzieży, druk cyfrowy: ulotki, wizytówki, pocztówki' },
  // https://reklamika.pl/
  { name: 'Reklamika', city: 'Białystok', voivodeship: 'podlaskie', address: null, phone: null, email: 'biuro@reklamika.pl', website: 'https://reklamika.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, ulotki, banery, roll-upy, szyldy, kasetony' },
  // https://reklama.grajewo.net.pl/sklep/
  { name: 'KK Design', city: 'Grajewo', voivodeship: 'podlaskie', address: 'ul. Kilińskiego 12, 19-200 Grajewo', phone: '+48 723 971 312', email: null, website: 'https://reklama.grajewo.net.pl', types: ['large', 'online'], description: 'Banery, plakaty, roll-upy, naklejki, nadruki DTF i haft na odzieży, ksero A0' },
  // https://twoj-druk.pl/
  { name: 'Twój Druk', city: 'Kleosin', voivodeship: 'podlaskie', address: 'ul. Tuwima 11, 16-001 Kleosin', phone: null, email: 'biuro@twoj-druk.pl', website: 'https://twoj-druk.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, kalendarze, koszulki, oklejanie aut' },
  // https://www.pixart.suwalki.pl/
  { name: 'PiXart', city: 'Suwałki', voivodeship: 'podlaskie', address: 'ul. T. Kościuszki 99, 16-400 Suwałki', phone: '+48 509 049 845', email: 'biuro@pixart.suwalki.pl', website: 'https://www.pixart.suwalki.pl', types: ['large'], description: 'Druk wielkoformatowy, poligrafia, oklejanie samochodów i witryn, szyldy, kasetony' },
  // https://rdcs.pl/
  { name: 'RDCS', city: 'Suwałki', voivodeship: 'podlaskie', address: 'ul. Przytorowa 19, 16-400 Suwałki', phone: '+48 87 566 66 92', email: 'biuro@rdcs.pl', website: 'https://rdcs.pl', types: ['large'], description: 'Banery, siatki, flagi, rollupy, wizytówki, teczki ofertowe, koperty firmowe' },
  // https://xpression.com.pl/
  { name: 'Xpression', city: 'Suwałki', voivodeship: 'podlaskie', address: 'ul. Północna 46A, 16-400 Suwałki', phone: '+48 87 566 74 98', email: 'xpression@xpression.com.pl', website: 'https://xpression.com.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Obsługa poligraficzna i reklamowa: druk wielkoformatowy, opakowania, etykiety, kalendarze' },
  // https://katet.eu/
  { name: 'Katet', city: 'Wysokie Mazowieckie', voivodeship: 'podlaskie', address: 'ul. Zambrowska 14, 18-200 Wysokie Mazowieckie', phone: '+48 504 266 241', email: 'info@katet.eu', website: 'https://katet.eu', types: ['digital', 'large'], description: 'Druk wielkoformatowy i cyfrowy: wizytówki, naklejki, reklama zewnętrzna' },
  // https://mzgraf.pl/
  { name: 'MZGraf', city: 'Wysokie Mazowieckie', voivodeship: 'podlaskie', address: 'ul. Ludowa 89, 18-200 Wysokie Mazowieckie', phone: '+48 86 275 41 31', email: 'biuro@mzgraf.pl', website: 'https://mzgraf.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk opakowań i etykiet, druk offsetowy i cyfrowy' },
  // https://bodruk.pl/
  { name: 'Drukarnia BoDruk', city: 'Łomża', voivodeship: 'podlaskie', address: 'ul. Łąkowa 3, 18-400 Łomża', phone: '+48 86 216 31 03', email: 'bok@bodruk.pl', website: 'https://bodruk.pl', types: ['offset', 'digital', 'large', 'books', 'labels', 'online'], description: 'Druk cyfrowy i offsetowy: wizytówki, ulotki, broszury, książki, plakaty, kalendarze' },
  // https://gmcpolska.pl/
  { name: 'GMC Polska', city: 'Łomża', voivodeship: 'podlaskie', address: 'ul. Poznańska 90, 18-400 Łomża', phone: '+48 518 680 341', email: 'biuro@gmcpolska.pl', website: 'https://gmcpolska.pl', types: ['offset', 'digital', 'online'], description: 'Druk cyfrowy i offsetowy: wizytówki, ulotki, kalendarze, gadżety, torby, oklejanie witryn' },
  // https://topdruk24.pl/
  { name: 'Top Druk', city: 'Łomża', voivodeship: 'podlaskie', address: 'ul. Nowogrodzka 151A, 18-400 Łomża', phone: '+48 86 473 02 12', email: 'bok@topdruk24.pl', website: 'https://topdruk24.pl', types: ['offset', 'digital', 'books', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, kalendarze, kartki świąteczne, katalogi' },
  // https://konkretstudio.pl/
  { name: 'Konkretstudio', city: 'Bolszewo', voivodeship: 'pomorskie', address: 'ul. Główna 1C, 84-239 Bolszewo', phone: '+48 507 150 881', email: 'biuro@konkretstudio.pl', website: 'https://konkretstudio.pl', types: ['large'], description: 'Druk wielkoformatowy, reklama zewnętrzna, odzież i gadżety reklamowe' },
  // https://craftprint.pl/
  { name: 'Drukarnia Craftprint', city: 'Chojnice', voivodeship: 'pomorskie', address: 'ul. Lichnowska 13, 89-600 Chojnice', phone: '+48 534 550 502', email: 'biuro@craftprint.pl', website: 'https://craftprint.pl', types: ['large', 'online'], description: 'Druk wielkoformatowy, naklejki, reklama na auta, szyldy i litery 3D' },
  // https://promodruk.com/
  { name: 'Drukarnia Promodruk', city: 'Chojnice', voivodeship: 'pomorskie', address: 'ul. M. Skłodowskiej-Curie 6, 89-600 Chojnice', phone: '+48 52 397 70 66', email: 'drukarnia@promodruk.com', website: 'https://promodruk.com', types: ['large', 'labels'], description: 'Usługi poligraficzne, druk wielkoformatowy i etykiety' },
  // https://standruk.pl/
  { name: 'Drukarnia Standruk', city: 'Chojnice', voivodeship: 'pomorskie', address: 'ul. Sienkiewicza 2, 89-600 Chojnice', phone: '+48 52 397 43 32', email: 'standruk@post.pl', website: 'https://standruk.pl', types: ['offset', 'digital', 'large', 'books', 'labels'], description: 'Druk offsetowy, cyfrowy, wielkoformatowy i UV, projekty, frezowanie CNC' },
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
  // https://drukifirmowe.pl/
  { name: 'Drukarnia Mirror', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Wiosenna 1, 80-178 Gdańsk', phone: '+48 58 349 78 88', email: 'mirror@drukifirmowe.pl', website: 'https://drukifirmowe.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy: wizytówki, kalendarze, ulotki, druki samokopiujące, książki' },
  // https://misiuro.pl/
  { name: 'Drukarnia Misiuro', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Gdańska 29, 80-518 Gdańsk', phone: '+48 58 342 26 18', email: 'biuro@misiuro.pl', website: 'https://misiuro.pl', types: ['offset', 'digital', 'books', 'labels'], description: 'Druk offsetowy do B1 i cyfrowy do A3+: ulotki, plakaty, katalogi, kalendarze, książki' },
  // https://normex.pl/kontakt-drukarnia-gdansk/
  { name: 'Drukarnia Normex', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Geodetów 8, 80-298 Gdańsk', phone: '+48 58 341 04 83', email: 'biuro@normex.pl', website: 'https://normex.pl', types: ['offset', 'books', 'labels'], description: 'Druk offsetowy: książki, katalogi, czasopisma, kalendarze, etykiety, akcydensy' },
  // https://drukarniatrojmiasto.pl/
  { name: 'Drukarnia Trójmiasto', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Chełmińska 55, 80-299 Gdańsk', phone: '+48 539 281 253', email: 'kontakt@drukarniatrojmiasto.pl', website: 'https://drukarniatrojmiasto.pl', types: ['large', 'books', 'labels', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, plakaty, roll-upy' },
  // https://grafton.com.pl/
  { name: 'Grafton', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Lubczykowa 50, 80-177 Gdańsk', phone: '+48 570 171 707', email: 'kontakt@grafton.com.pl', website: 'https://grafton.com.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Studio graficzne i drukarnia online: ulotki, wizytówki, katalogi, druk wielkoformatowy' },
  // https://kordes.pl/
  { name: 'Kordes', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Kołobrzeska 59e, 80-396 Gdańsk', phone: '+48 58 556 44 83', email: 'kordes@kordes.pl', website: 'https://kordes.pl', types: ['digital', 'large', 'online'], description: 'Druk od ręki i ksero, prace dyplomowe, wizytówki, naklejki, pieczątki' },
  // https://mr-copy.pl/
  { name: 'MR. COPY', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'al. Grunwaldzka 82, 80-244 Gdańsk', phone: '+48 515 152 997', email: 'recepcja@mr-copy.pl', website: 'https://mr-copy.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, wielkoformatowy, UV i DTF: wizytówki, ulotki, banery, prace dyplomowe' },
  // https://media-vision.com.pl/
  { name: 'Media Vision', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Śnieżna 5, 80-554 Gdańsk', phone: '+48 58 340 49 00', email: 'biuro@media-vision.com.pl', website: 'https://media-vision.com.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, kampanie reklamowe' },
  // https://www.poliplus.com.pl/
  { name: 'Poli-Plus', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Litewska 16, 80-719 Gdańsk', phone: '+48 609 107 706', email: null, website: 'https://www.poliplus.com.pl', types: ['digital', 'labels'], description: 'Cyfrowy druk etykiet samoprzylepnych: papierowych, foliowych, transparentnych' },
  // https://prostyformat.pl/
  { name: 'Prosty Format', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Śnieżna 2, 80-554 Gdańsk', phone: '+48 537 248 005', email: 'kontakt@prostyformat.pl', website: 'https://prostyformat.pl', types: ['large'], description: 'Druk wielkoformatowy, oklejanie witryn, litery 3D, neony LED, kasetony' },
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
  // https://www.polgrafsystem.pl/pl
  { name: 'Pol-Graf System', city: 'Kościerzyna', voivodeship: 'pomorskie', address: 'ul. Słodowa 2, 83-400 Kościerzyna', phone: '+48 58 686 39 73', email: 'biuro@polgrafsystem.pl', website: 'https://www.polgrafsystem.pl', types: ['large'], description: 'Drukarnia i studio reklamy: druk wielkoformatowy i materiały reklamowe' },
  // https://drukarniasiedem.pl/
  { name: 'Drukarnia Siedem', city: 'Kwidzyn', voivodeship: 'pomorskie', address: 'ul. 11 Listopada, 82-500 Kwidzyn', phone: '+48 55 275 93 94', email: 'info@drukarniasiedem.pl', website: 'https://drukarniasiedem.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk UV, cyfrowy i offsetowy: banery, wizytówki, katalogi, kalendarze, szyldy, gadżety' },
  // https://drukarniaroma.pl/
  { name: 'Drukarnia ROMA', city: 'Malbork', voivodeship: 'pomorskie', address: 'ul. Dybowskiego 2, 82-200 Malbork', phone: null, email: 'biuro@drukarniaroma.pl', website: 'https://drukarniaroma.pl', types: ['offset', 'digital'], description: 'Usługi poligraficzne i reklamowe' },
  // https://hp-graf.pl/
  { name: 'HP-Graf', city: 'Malbork', voivodeship: 'pomorskie', address: 'ul. Grunwaldzka 22/1, 82-200 Malbork', phone: '+48 513 936 367', email: 'biuro@hp-graf.pl', website: 'https://hp-graf.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, projektowanie, oklejanie' },
  // https://www.reklama.malbork.pl/
  { name: 'PRO-ART', city: 'Malbork', voivodeship: 'pomorskie', address: 'ul. Juliusza Słowackiego 64/1, 82-200 Malbork', phone: '+48 55 647 47 77', email: 'biuro@reklama.malbork.pl', website: 'https://www.reklama.malbork.pl', types: ['large'], description: 'Druk wielkoformatowy, szyldy, reklama świetlna, oklejanie witryn i pojazdów' },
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
  // https://jvduet.pl/
  { name: 'J.V. Duet', city: 'Starogard Gdański', voivodeship: 'pomorskie', address: 'ul. Pelplińska 2c, 83-200 Starogard Gdański', phone: null, email: 'biuro@jvduet.pl', website: 'https://jvduet.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy i cyfrowy: banery, ulotki; projektowanie reklam' },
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
  // https://www.drukarniatinta.pl/
  { name: 'Drukarnia TINTA', city: 'Działdowo', voivodeship: 'warmińsko-mazurskie', address: 'ul. Żwirki i Wigury 22, 13-200 Działdowo', phone: '+48 500 401 682', email: 'biuro@drukarniatinta.pl', website: 'https://www.drukarniatinta.pl', types: ['offset', 'packaging'], description: 'Druk offsetowy konwencjonalny i UV, produkcja rolowa, uszlachetnienia, opakowania' },
  // https://www.drukarniaelgraf.pl/
  { name: 'Drukarnia Elgraf', city: 'Elbląg', voivodeship: 'warmińsko-mazurskie', address: 'ul. Komeńskiego 19A, 82-300 Elbląg', phone: '+48 55 239 60 00', email: 'biuro@drukarniaelgraf.pl', website: 'https://www.drukarniaelgraf.pl', types: ['offset', 'digital', 'labels'], description: 'Zakład poligraficzny: druk offsetowy i cyfrowy, etykiety' },
  // https://www.laser-kolor.pl/
  { name: 'Laser Kolor Bis', city: 'Elbląg', voivodeship: 'warmińsko-mazurskie', address: 'ul. 1 Maja 35, 82-300 Elbląg', phone: '+48 55 232 71 02', email: 'zamowienia@laser-kolor.pl', website: 'https://www.laser-kolor.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, kserografia, oprawy, skanowanie' },
  // https://www.volprint.pl/
  { name: 'Volprint', city: 'Elbląg', voivodeship: 'warmińsko-mazurskie', address: 'ul. Pomorska 37/1, 82-300 Elbląg', phone: '+48 55 643 59 66', email: 'biuro@volprint.pl', website: 'https://www.volprint.pl', types: ['offset', 'digital', 'large'], description: 'Studio reklamy i drukarnia: druk offsetowy, cyfrowy i wielkoformatowy' },
  // https://gama.elk.pl/
  { name: 'Gama Reklama', city: 'Ełk', voivodeship: 'warmińsko-mazurskie', address: 'ul. Suwalska 72, 19-300 Ełk', phone: '+48 504 478 310', email: 'biuro@gama.elk.pl', website: 'https://gama.elk.pl', types: ['large'], description: 'Druk wielkoformatowy, druk na folii, szyldy, litery przestrzenne' },
  // https://drukarnia.elk.pl/
  { name: 'Goodidea Print', city: 'Ełk', voivodeship: 'warmińsko-mazurskie', address: 'ul. Wojska Polskiego 70/U3, 19-300 Ełk', phone: '+48 507 327 607', email: 'biuro@goodidea.im', website: 'https://drukarnia.elk.pl', types: ['large', 'labels', 'online'], description: 'Druk reklamowy: wizytówki, ulotki, plakaty, banery, roll-upy, naklejki' },
  // https://www.adr.pl/
  { name: 'ADR', city: 'Giżycko', voivodeship: 'warmińsko-mazurskie', address: 'ul. Przemysłowa 8, 11-500 Giżycko', phone: null, email: 'adr@adr.pl', website: 'https://www.adr.pl', types: ['large'], description: 'Banery, tablice reklamowe, ulotki' },
  // https://eristo.pl/
  { name: 'Eristo', city: 'Gronowo Górne', voivodeship: 'warmińsko-mazurskie', address: 'ul. Agatowa 5, 82-310 Gronowo Górne', phone: '+48 55 237 90 00', email: 'biuro@eristo.pl', website: 'https://eristo.pl', types: ['large'], description: 'Pracownia reklam: druk wielkoformatowy, szyldy, neony, oklejanie pojazdów' },
  // https://www.patrzreklama.pl/
  { name: 'Patrz', city: 'Iława', voivodeship: 'warmińsko-mazurskie', address: 'ul. Kwidzyńska 28, 14-200 Iława', phone: '+48 696 468 169', email: 'patrz27@wp.pl', website: 'https://www.patrzreklama.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy, laminowanie wydruków, nadruki na tkaninach, reklama' },
  // https://fabryka-reklamy.com/
  { name: 'Fabryka Reklamy', city: 'Kętrzyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Dworcowa 17 A, 11-400 Kętrzyn', phone: '+48 504 272 215', email: 'biuro@fabryka-reklamy.com', website: 'https://fabryka-reklamy.com', types: ['large', 'packaging', 'labels'], description: 'Wizytówki, plakaty, ulotki, etykiety, banery, opakowania, kasetony' },
  // https://dgprint.pl/
  { name: 'DGprint', city: 'Mrągowo', voivodeship: 'warmińsko-mazurskie', address: 'ul. Brzozowa 16d, 11-700 Mrągowo', phone: '+48 698 135 205', email: 'drukarnia@dgprint.pl', website: 'https://dgprint.pl', types: ['digital', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, plakaty, broszury, kalendarze, druk UV' },
  // https://www.afwmazury.com.pl/
  { name: 'AFW Mazury', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: null, phone: '+48 89 542 75 20', email: 'mazury@afwmazury.com.pl', website: 'https://www.afwmazury.com.pl', types: ['offset', 'books'], description: 'Druk offsetowy: kalendarze, książki, albumy; introligatornia, wydawnictwo' },
  // https://www.bib.olsztyn.pl/
  { name: 'BiB', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Zakole 17, 10-699 Olsztyn', phone: '+48 696 653 007', email: 'biuro@bib.com.pl', website: 'https://www.bib.olsztyn.pl', types: ['large'], description: 'Wizytówki, pieczątki, banery i reklamy' },
  // https://collorprint.pl/
  { name: 'CollorPrint', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Bajkowa 1/2a, 10-696 Olsztyn', phone: '+48 89 670 61 51', email: 'online@collorprint.pl', website: 'https://collorprint.pl', types: ['offset', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, plakaty; druk offsetowy' },
  // https://drukarniacyfrowa.olsztyn.pl/
  { name: 'Drukarnia Cyfrowa Olsztyn', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Warszawska 105, 10-701 Olsztyn', phone: '+48 89 535 43 54', email: 'druk@drukarniacyfrowa.olsztyn.pl', website: 'https://drukarniacyfrowa.olsztyn.pl', types: ['digital'], description: 'Drukarnia cyfrowa, usługi poligraficzne' },
  // https://gutgraf.pl/kontakt/
  { name: 'Drukarnia Gutgraf', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Bałtycka 131, 10-176 Olsztyn', phone: '+48 89 523 81 01', email: 'gutgraf@gutgraf.pl', website: 'https://gutgraf.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy, druk i oprawa książek, foldery, katalogi, ulotki' },
  // https://drukarniajn.pl/
  { name: 'Drukarnia Niestępscy', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Poprzeczna 13B, 10-282 Olsztyn', phone: '+48 606 259 260', email: 'drukarniajn@drukarniajn.pl', website: 'https://drukarniajn.pl', types: ['offset', 'digital', 'large'], description: 'Usługi poligraficzne: druk offsetowy i cyfrowy, wizytówki, ulotki' },
  // https://www.drukowanieulotek.pl/
  { name: 'DrukowanieUlotek.pl', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Sokola 6c, 11-041 Olsztyn', phone: '+48 733 854 180', email: 'info@drukowanieulotek.pl', website: 'https://www.drukowanieulotek.pl', types: ['offset', 'digital', 'large', 'packaging', 'online'], description: 'Drukarnia internetowa: katalogi, ulotki, plakaty, wizytówki, opakowania' },
  // https://graften.pl/
  { name: 'Graften', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Oczapowskiego 9, 10-718 Olsztyn', phone: '+48 89 530 55 56', email: 'drukarnia@graften.pl', website: 'https://graften.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, ksero, druk CAD, tablice i szyldy' },
  // https://druk.olsztyn.pl/
  { name: 'Introdruk', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Żniwna 53, 10-810 Olsztyn', phone: '+48 89 527 17 29', email: 'intro@druk.olsztyn.pl', website: 'https://druk.olsztyn.pl', types: ['offset', 'digital', 'labels'], description: 'Druk offsetowy i cyfrowy, introligatornia: wizytówki, ulotki, teczki, druki, etykiety' },
  // https://drukarniamastergraf.pl/
  { name: 'Mastergraf', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Edwarda Mroza 13 lok. G, 10-692 Olsztyn', phone: '+48 89 541 21 59', email: 'mastergraf.olsztyn@wp.pl', website: 'https://drukarniamastergraf.pl', types: ['digital', 'large'], description: 'Druk cyfrowy, ksero, wizytówki, ulotki, plakaty, banery, oprawa prac' },
  // https://www.ozgraf.com.pl/kontakt/
  { name: 'OZGraf Olsztyńskie Zakłady Graficzne', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Towarowa 2, 10-417 Olsztyn', phone: '+48 89 533 43 80', email: 'ozgraf@ozgraf.com.pl', website: 'https://www.ozgraf.com.pl', types: ['offset', 'books'], description: 'Druk offsetowy i oprawa książek: twarda, zintegrowana, miękka i zeszytowa' },
  // https://olprez.pl/
  { name: 'OlPrez', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Hanowskiego 5 lok. 1, 10-687 Olsztyn', phone: '+48 531 711 911', email: 'biuro@olprez.pl', website: 'https://olprez.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy i wielkoformatowy, poligrafia, naklejki, pieczątki, znakowanie odzieży' },
  // https://tomactive.pl/
  { name: 'TomActive', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Obrońców Tobruku 7, 11-041 Olsztyn', phone: null, email: 'biuro@tomactive.pl', website: 'https://tomactive.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i offsetowy, projektowanie graficzne, usługi wykończeniowe' },
  // https://www.warmiaprint.pl/
  { name: 'Warmia Print', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Pstrowskiego 35C, 10-601 Olsztyn', phone: '+48 510 722 279', email: 'druk@warmiaprint.pl', website: 'https://www.warmiaprint.pl', types: ['digital', 'large'], description: 'Druk wizytówek, ulotek, banerów i kalendarzy od 1 sztuki' },
  // https://wielkierzeczy.com/
  { name: 'Wielkie Rzeczy', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: null, phone: '+48 534 594 901', email: 'studio@wielkierzeczy.com', website: 'https://wielkierzeczy.com', types: ['large', 'online'], description: 'Druk wielkoformatowy na folii, siatkach mesh i banerach; zamówienia online' },
  // https://poligrafia.uwm.edu.pl/
  { name: 'Zakład Poligraficzny UWM', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: null, phone: '+48 89 523 47 37', email: null, website: 'https://poligrafia.uwm.edu.pl', types: ['books'], description: 'Wizytówki, notesy, teczki, plakaty, kalendarze, książki, oprawa prac dyplomowych' },
  // https://drukarniaostroda.pl/
  { name: 'Drukarnia Ostróda', city: 'Ostróda', voivodeship: 'warmińsko-mazurskie', address: 'ul. Piastowska 4/85, 14-100 Ostróda', phone: '+48 730 061 813', email: 'kontakt@drukarniaostroda.pl', website: 'https://drukarniaostroda.pl', types: ['large', 'labels', 'online'], description: 'Naklejki, etykiety, banery, plakaty, wizytówki, ulotki, druk wielkoformatowy' },
  // https://fabrykabanerow.pl/
  { name: 'FabrykaBanerow.pl', city: 'Pisz', voivodeship: 'warmińsko-mazurskie', address: 'ul. Kościuszki 6, 12-200 Pisz', phone: '+48 87 423 57 63', email: 'drukujemy@fabrykabanerow.pl', website: 'https://fabrykabanerow.pl', types: ['large', 'labels', 'online'], description: 'Druk wielkoformatowy online: banery, naklejki, plakaty, folie, druk UV' },
  // https://sprecograf.pl/kontakt/
  { name: 'Drukarnia Spręcograf', city: 'Spręcowo', voivodeship: 'warmińsko-mazurskie', address: 'Spręcowo 17 A, 11-001 Dywity', phone: '+48 89 512 00 92', email: 'druk@sprecograf.pl', website: 'https://sprecograf.pl', types: ['offset', 'digital', 'books', 'packaging'], description: 'Druk offsetowy i cyfrowy: książki, kalendarze, opakowania, ulotki, katalogi' },
  // https://printex.szczytno.pl/
  { name: 'Printex', city: 'Szczytno', voivodeship: 'warmińsko-mazurskie', address: 'ul. Polska 12, 12-100 Szczytno', phone: '+48 89 624 53 05', email: 'biuro@printex.szczytno.pl', website: 'https://printex.szczytno.pl', types: ['large'], description: 'Pieczątki, wizytówki, banery, wydruki A3/A4, ksero' },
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
  // https://pixprint.pl/
  { name: 'PixPrint', city: 'Gniezno', voivodeship: 'wielkopolskie', address: 'ul. Paderewskiego 60, 62-200 Gniezno', phone: '+48 791 471 581', email: 'biuro@pixprint.pl', website: 'https://pixprint.pl', types: ['digital', 'large', 'online'], description: 'Druk wielkoformatowy i cyfrowy: banery, naklejki, magnesy, fotoobrazy, roll-upy' },
  // https://www.agmisdruk.pl/
  { name: 'agmis druk', city: 'Gniezno', voivodeship: 'wielkopolskie', address: 'ul. Spichrzowa 4a, 62-200 Gniezno', phone: '+48 509 325 843', email: 'biuro@agmisdruk.pl', website: 'https://www.agmisdruk.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: katalogi, ulotki, teczki, etykiety, opakowania z nadrukiem' },
  // https://finitoreklama.pl/
  { name: 'Finito', city: 'Gostyń', voivodeship: 'wielkopolskie', address: 'ul. Ogrodowa 9, 63-800 Gostyń', phone: '+48 731 977 433', email: 'biuro@finitoreklama.pl', website: 'https://finitoreklama.pl', types: ['offset', 'digital', 'large'], description: 'Druki cyfrowe i offsetowe: bilety, kalendarze, katalogi, ulotki, plakaty, teczki' },
  // https://b-g.pl/
  { name: 'B-G', city: 'Gołuski', voivodeship: 'wielkopolskie', address: 'Leśna 36, 62-070 Gołuski', phone: '+48 61 843 31 81', email: 'biuro@b-g.pl', website: 'https://b-g.pl', types: ['packaging', 'labels'], description: 'Druk fleksograficzny: etykiety termokurczliwe sleeve, samoprzylepne, kapturki' },
  // https://drukarniagrodruk.pl/
  { name: 'Grodruk', city: 'Grodzisk Wielkopolski', voivodeship: 'wielkopolskie', address: 'ul. Kościańska 28/30, 62-065 Grodzisk Wielkopolski', phone: '+48 606 371 828', email: 'grodruk@ppt.pl', website: 'https://drukarniagrodruk.pl', types: ['offset', 'digital', 'packaging'], description: 'Produkcja opakowań kartonowych i podkładów cukierniczych, druk zaproszeń i kalendarzy' },
  // https://druk-plus.pl/
  { name: 'DRUK PLUS', city: 'Janikowo', voivodeship: 'wielkopolskie', address: 'ul. Gnieźnieńska 26/28, Janikowo, 62-006 Kobylnica', phone: '+48 502 056 154', email: null, website: 'https://druk-plus.pl', types: ['offset', 'digital', 'packaging'], description: 'Druk cyfrowy i offsetowy dla firm, opakowania, uszlachetnianie i obróbka' },
  // https://www.ekorol.info/
  { name: 'Ekorol', city: 'Janikowo', voivodeship: 'wielkopolskie', address: 'ul. Ustronna 7, 62-006 Janikowo', phone: '+48 61 872 45 61', email: null, website: 'https://www.ekorol.info', types: ['digital', 'packaging', 'labels'], description: 'Etykiety samoprzylepne i opakowania miękkie z nadrukiem na roli' },
  // https://triadadruk.pl/
  { name: 'Triada Druk', city: 'Janikowo', voivodeship: 'wielkopolskie', address: 'ul. Szybowcowa 11, 62-006 Janikowo', phone: '+48 61 815 05 20', email: 'info@triadadruk.pl', website: 'https://triadadruk.pl', types: ['offset', 'packaging', 'labels'], description: 'Offsetowy druk etykiet produktowych: klejonych na mokro, ciętych, sztancowanych' },
  // https://dnj.pl/
  { name: 'Drukarnia DNJ', city: 'Jarocin', voivodeship: 'wielkopolskie', address: 'ul. Poznańska 33, 63-200 Jarocin', phone: '+48 62 747 17 37', email: 'biuro@dnj.pl', website: 'https://dnj.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: etykiety, opakowania, katalogi, broszury, gazety, kalendarze' },
  // https://drukarnia.24studio.pl/
  { name: 'Drukarnia 24studio.pl', city: 'Kalisz', voivodeship: 'wielkopolskie', address: 'ul. Czaszkowska 8, 62-800 Kalisz', phone: '+48 62 727 20 12', email: 'kontakt@24studio.pl', website: 'https://drukarnia.24studio.pl', types: ['offset', 'digital', 'large'], description: 'Ulotki, wizytówki, plakaty, katalogi, broszury, banery, zaproszenia, pieczątki' },
  // https://www.ledografik.pl/
  { name: 'Ledo Grafik', city: 'Kalisz', voivodeship: 'wielkopolskie', address: 'ul. Księdza Józefa Sieradzana 9, 62-800 Kalisz', phone: null, email: 'reklama@ledografik.pl', website: 'https://www.ledografik.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: druki CMR, kalendarze, ulotki, banery' },
  // https://ccllabel-poznan.pl/
  { name: 'CCL Label', city: 'Kiekrz', voivodeship: 'wielkopolskie', address: 'ul. Kierska 78, 62-090 Kiekrz', phone: '+48 61 896 05 00', email: 'biuropoland@cclind.com', website: 'https://ccllabel-poznan.pl', types: ['digital', 'labels'], description: 'Druk etykiet' },
  // https://agencjaespero.pl/
  { name: 'Agencja Reklamowa Espero', city: 'Konin', voivodeship: 'wielkopolskie', address: 'ul. Młodzieżowa 24, 62-510 Konin', phone: '+48 501 134 999', email: 'agencjaespero@autograf.pl', website: 'https://agencjaespero.pl', types: ['offset', 'digital', 'large'], description: 'Druk reklamowy i wielkoformatowy, poligrafia, billboardy, reklama zewnętrzna' },
  // https://drukarnia.konin.pl/
  { name: 'Drukarnia Konin', city: 'Konin', voivodeship: 'wielkopolskie', address: 'ul. Wiosny Ludów 1, 62-500 Konin', phone: '+48 608 378 860', email: 'biuro@drukarnia.konin.pl', website: 'https://drukarnia.konin.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Drukarnia cyfrowa ze sklepem online: ulotki, wizytówki, pieczątki, kalendarze, banery' },
  // https://www.strefatworcza.pl/
  { name: 'Strefa Twórcza', city: 'Konin', voivodeship: 'wielkopolskie', address: 'ul. Szarotki 4, 62-510 Konin', phone: '+48 63 249 02 78', email: 'biuro@strefatworcza.pl', website: 'https://www.strefatworcza.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy, wielkoformatowy i offsetowy, pracownia fotografii' },
  // https://www.unicum.com.pl/
  { name: 'Unicum', city: 'Koziegłowy', voivodeship: 'wielkopolskie', address: 'ul. Leśna 37, 62-028 Koziegłowy', phone: '+48 61 892 86 00', email: 'sekretariat@unicum.com.pl', website: 'https://www.unicum.com.pl', types: ['packaging', 'labels'], description: 'Druk etykiet samoprzylepnych na roli, etykiet foliowych i termokurczliwych' },
  // https://www.transdruk.pl/
  { name: 'Drukarnia Trans-Druk', city: 'Kraśnica', voivodeship: 'wielkopolskie', address: 'Kraśnica 84, 62-590 Golina', phone: '+48 63 245 83 31', email: 'transdruk@transdruk.pl', website: 'https://www.transdruk.pl', types: ['offset', 'books'], description: 'Drukarnia dziełowa offsetowa: druk książek i publikacji dla wydawnictw' },
  // https://jw.pl/
  { name: 'JW.pl', city: 'Kępa', voivodeship: 'wielkopolskie', address: 'ul. Mirabelkowa 25, 64-500 Kępa', phone: '+48 793 708 077', email: 'bm@jw.pl', website: 'https://jw.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk cyfrowy: katalogi, książki, druk wielkoformatowy' },
  // https://libra-wrd.pl/
  { name: 'Libra', city: 'Leszno', voivodeship: 'wielkopolskie', address: 'ul. Jagiellońska 4, 64-100 Leszno', phone: '+48 65 529 90 97', email: null, website: 'https://libra-wrd.pl', types: ['digital'], description: 'Druk cyfrowy, ksero i pieczątki' },
  // https://drukarnia-sts.pl/
  { name: 'Drukarnia STS', city: 'Lubasz', voivodeship: 'wielkopolskie', address: 'ul. Nowa 24, 64-720 Lubasz', phone: '+48 67 255 27 74', email: 'kontakt@drukarnia-sts.pl', website: 'https://drukarnia-sts.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, introligatornia, pieczątki' },
  // https://interpoligraf.pl/
  { name: 'InterPOLIGRAF', city: 'Luboń', voivodeship: 'wielkopolskie', address: null, phone: null, email: 'biuro@interpoligraf.pl', website: 'https://interpoligraf.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy na zamówienie' },
  // https://poligrafia-puk.pl/
  { name: 'Poligrafia Krzysztof Puk', city: 'Międzychód', voivodeship: 'wielkopolskie', address: 'ul. Bolesława Chrobrego 6, 64-400 Międzychód', phone: '+48 504 519 831', email: 'krzysztofpuk@vp.pl', website: 'https://poligrafia-puk.pl', types: ['offset', 'digital', 'large'], description: 'Druk UV, wielkoformatowy, cyfrowy i offsetowy: wizytówki, ulotki, plakaty, koszulki' },
  // https://drukarniakazimierz.pl/
  { name: 'Drukarnia Kazimierz', city: 'Nowy Tomyśl', voivodeship: 'wielkopolskie', address: 'ul. Piłsudskiego 4, 64-300 Nowy Tomyśl', phone: '+48 61 442 34 33', email: 'kazimierz@post.pl', website: 'https://drukarniakazimierz.pl', types: ['digital'], description: 'Druk cyfrowy, pieczątki, materiały reklamowe' },
  // https://zebra-polska.com.pl/
  { name: 'Drukarnia Zebra', city: 'Oborniki', voivodeship: 'wielkopolskie', address: 'ul. Łąkowa 3, 64-600 Oborniki', phone: '+48 531 598 979', email: 'biuro@zebra-polska.com.pl', website: 'https://zebra-polska.com.pl', types: ['packaging', 'labels'], description: 'Fleksograficzny druk etykiet samoprzylepnych, laminowanych i satynowych' },
  // https://www.flash-reklama.pl/
  { name: 'Drukarnia Flash', city: 'Ostrów Wielkopolski', voivodeship: 'wielkopolskie', address: 'ul. Topolowa 150, 63-400 Ostrów Wielkopolski', phone: '+48 691 072 551', email: 'biuro@flash-reklama.pl', website: 'https://www.flash-reklama.pl', types: ['large', 'labels'], description: 'Naklejki, banery, oklejanie aut, kasetony i litery 3D' },
  // https://graficolor.com.pl/
  { name: 'Graficolor', city: 'Ostrów Wielkopolski', voivodeship: 'wielkopolskie', address: 'ul. Staroprzygodzka 137, 63-400 Ostrów Wielkopolski', phone: '+48 62 505 70 67', email: 'biuro@graficolor.com.pl', website: 'https://graficolor.com.pl', types: ['digital'], description: 'Reklama w punkcie sprzedaży, reklama zewnętrzna, naklejki, druki dedykowane, poligrafia' },
  // https://www.drukomat.pl/
  { name: 'Drukomat', city: 'Piła', voivodeship: 'wielkopolskie', address: 'ul. Wypoczynkowa 13, 64-920 Piła', phone: '+48 22 211 12 22', email: 'kontakt@drukomat.pl', website: 'https://www.drukomat.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels', 'online'], description: 'Drukarnia internetowa: wizytówki, kalendarze, ulotki, plakaty, katalogi, wielki format' },
  // https://elso.pl/
  { name: 'ELSO', city: 'Piła', voivodeship: 'wielkopolskie', address: 'ul. Szybowników 11, 64-920 Piła', phone: '+48 67 214 80 00', email: 'biuro@elso.pl', website: 'https://elso.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Ulotki, gazetki reklamowe, katalogi, notesy, broszury, książki, banery, druk na folii' },
  // https://k2print.pl/
  { name: 'K2 Print', city: 'Piła', voivodeship: 'wielkopolskie', address: 'ul. Wawelska 118, 64-920 Piła', phone: '+48 690 009 099', email: 'kontakt@k2print.pl', website: 'https://k2print.pl', types: ['digital', 'large', 'online'], description: 'Drukarnia internetowa: ulotki, wizytówki, banery, roll-upy' },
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
  // https://drukujemyetykiety.com/
  { name: 'DrukujemyEtykiety.com', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Łazienna 4, 61-857 Poznań', phone: '+48 501 748 636', email: null, website: 'https://drukujemyetykiety.com', types: ['offset', 'labels'], description: 'Druk offsetowy etykiet arkuszowych WGL, projekty graficzne, etykiety eksportowe' },
  // https://iwoflex.pl/
  { name: 'Iwoflex', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Hawelańska 1, 61-625 Poznań', phone: '+48 61 811 52 03', email: 'biuro@iwoflex.pl', website: 'https://iwoflex.pl', types: ['packaging'], description: 'Druk fleksograficzny opakowań' },
  // https://www.kseroa0.pl/
  { name: 'KseroA0', city: 'Poznań', voivodeship: 'wielkopolskie', address: null, phone: '+48 531 610 996', email: 'druk@kseroa0.pl', website: 'https://www.kseroa0.pl', types: ['digital', 'large'], description: 'Druk i ksero A0, wydruki CAD, skanowanie wielkoformatowe, druk reklamowy' },
  // https://www.lprint.pl/
  { name: 'Lprint', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Spławie 15, 61-312 Poznań', phone: '+48 502 581 388', email: 'biuro@lprint.pl', website: 'https://www.lprint.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk cyfrowy, offsetowy i offsetowy UV, opakowania, etykiety' },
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
  // https://t-pack.pl/
  { name: 'T-Pack', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Konopnickiej 16/3, 60-771 Poznań', phone: '+48 881 290 270', email: null, website: 'https://t-pack.pl', types: ['packaging', 'labels', 'online'], description: 'Druk etykiet samoprzylepnych i na rolkach, personalizowane opakowania' },
  // https://vmgprint.pl/
  { name: 'VMG Print', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Unii Lubelskiej 1, 61-249 Poznań', phone: null, email: 'biuro@vmg.pl', website: 'https://vmgprint.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Drukarnia offsetowa z certyfikatami ISO 9001:2015 i FSC' },
  // https://vega-cd.pl/
  { name: 'Vega', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Karpińskiej 16, 60-462 Poznań', phone: '+48 601 706 645', email: null, website: 'https://vega-cd.pl', types: ['offset', 'digital', 'packaging'], description: 'Tłoczenie i nadruk płyt CD/DVD, druk opakowań do płyt, usługi drukarni' },
  // https://zakladgraficzny.up.poznan.pl/
  { name: 'Zakład Graficzny UPP', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Wojska Polskiego 67, 60-625 Poznań', phone: '+48 61 846 62 55', email: 'zakgraf@up.poznan.pl', website: 'https://zakladgraficzny.up.poznan.pl', types: ['offset', 'digital', 'books'], description: 'Drukarnia uczelniana: druk książek i publikacji, komputerowe przygotowanie do druku' },
  // https://drukarniarawicz.pl/
  { name: 'Drukarnia Multigraf', city: 'Rawicz', voivodeship: 'wielkopolskie', address: 'ul. Stanisława Staszica 4, 63-900 Rawicz', phone: '+48 602 514 501', email: 'drukarniarawicz@gmail.com', website: 'https://drukarniarawicz.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy i offsetowy, etykiety na rolkach, druk wielkoformatowy' },
  // https://natalii-rolldruk.pl/
  { name: 'Natalii', city: 'Rokietnica', voivodeship: 'wielkopolskie', address: 'ul. Golęcińska 39, 62-090 Rokietnica', phone: '+48 61 814 51 15', email: 'info@natalii-rolldruk.pl', website: 'https://natalii-rolldruk.pl', types: ['digital', 'packaging', 'labels'], description: 'Druk fleksograficzny i cyfrowy etykiet samoprzylepnych, shrink sleeve, IML' },
  // https://druk-24.com.pl/
  { name: 'Druk-24', city: 'Siekierki Małe', voivodeship: 'wielkopolskie', address: 'ul. Jasińska 19, 62-020 Siekierki Małe', phone: '+48 452 442 390', email: null, website: 'https://druk-24.com.pl', types: ['large', 'labels', 'online'], description: 'Drukarnia online: banery, roll-upy, ścianki reklamowe, druk wielkoformatowy' },
  // https://pawdruk.pl/kontakt/
  { name: 'Paw Druk', city: 'Suchy Las', voivodeship: 'wielkopolskie', address: 'ul. Obornicka 49A, 62-002 Suchy Las', phone: '+48 61 843 38 10', email: 'biuro@pawdruk.pl', website: 'https://pawdruk.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy, cyfrowy, UV i sitodruk: opakowania, etykiety, druki reklamowe' },
  // https://techkolor.pl/
  { name: 'Techkolor', city: 'Swarzędz', voivodeship: 'wielkopolskie', address: 'ul. Pogodna 30, 62-020 Swarzędz', phone: '+48 601 152 662', email: 'biuro@techkolor.pl', website: 'https://techkolor.pl', types: ['packaging'], description: 'Sitodruk UV, tampodruk i hot stamping na butelkach i opakowaniach' },
  // https://unicorn.turek.pl/
  { name: 'Unicorn T&T', city: 'Turek', voivodeship: 'wielkopolskie', address: 'ul. Browarna 7, 62-700 Turek', phone: '+48 63 289 17 28', email: 'biuro@unicorn.turek.pl', website: 'https://unicorn.turek.pl', types: ['offset', 'large'], description: 'Drukarnia, wydruki wielkoformatowe, introligatornia, pieczątki, artykuły biurowe' },
  // https://agmart.com.pl/
  { name: 'agmART', city: 'Turek', voivodeship: 'wielkopolskie', address: 'Kaczki Średnie 71, 62-700 Turek', phone: '+48 63 233 90 01', email: 'biuro@agmart.com.pl', website: 'https://agmart.com.pl', types: ['digital', 'large', 'labels', 'online'], description: 'Banery, szyldy, wizytówki, ulotki, naklejki, oklejanie pojazdów, druk UV, pieczątki' },
  // https://www.poligrafiamf.pl/
  { name: 'PMF Poligrafia Marketing Finanse', city: 'Wągrowiec', voivodeship: 'wielkopolskie', address: 'ul. Kwiatowa 25, 62-100 Wągrowiec', phone: '+48 67 262 35 59', email: 'pmf.esw@gmail.com', website: 'https://www.poligrafiamf.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy, usługi poligraficzne' },
  // https://www.sors.net.pl/
  { name: 'SORS', city: 'Zbąszyń', voivodeship: 'wielkopolskie', address: 'ul. 17 Stycznia 2A, 64-360 Zbąszyń', phone: '+48 508 077 735', email: 'sors@sors.net.pl', website: 'https://www.sors.net.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: ulotki, katalogi, etykiety, banery' },
  // https://www.drukarniasrem.pl/
  { name: 'Drukarnia Tomczak', city: 'Śrem', voivodeship: 'wielkopolskie', address: 'ul. Roweckiego 35, 63-100 Śrem', phone: '+48 61 284 12 08', email: 'biuro@drukarniasrem.pl', website: 'https://www.drukarniasrem.pl', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy: materiały reklamowe, ulotki, banery, plakaty, katalogi, etykiety, naklejki' },
  // https://galeris.pl/pl/
  { name: 'Grupa Galeris', city: 'Śrem', voivodeship: 'wielkopolskie', address: 'ul. Wojska Polskiego 5/1, 63-100 Śrem', phone: '+48 515 419 615', email: 'biuro@galeris.pl', website: 'https://galeris.pl', types: ['large', 'labels'], description: 'Wydruki wielkoformatowe, banery, ulotki, wizytówki, pieczątki, gadżety reklamowe' },
  // https://poligrafia24.com.pl/
  { name: 'S&S Poligrafia', city: 'Śrem', voivodeship: 'wielkopolskie', address: 'ul. Sikorskiego 39, 63-100 Śrem', phone: '+48 506 034 529', email: 'biuro@poligrafia24.com.pl', website: 'https://poligrafia24.com.pl', types: ['offset', 'digital'], description: 'Drukarnia i introligatornia: druk offsetowy i cyfrowy, usługi introligatorskie' },
  // https://drukarnia-etykiety.pl/
  { name: 'BART', city: 'Środa Wielkopolska', voivodeship: 'wielkopolskie', address: 'ul. Nekielska 16, 63-000 Środa Wielkopolska', phone: '+48 61 285 35 68', email: 'biuro@ppuhbart.pl', website: 'https://drukarnia-etykiety.pl', types: ['labels'], description: 'Druk etykiet samoprzylepnych na roli' },
  // https://abedik.com.pl/
  { name: 'Abedik', city: 'Żerniki', voivodeship: 'wielkopolskie', address: 'ul. Gutenberga 5, 62-023 Żerniki', phone: '+48 61 624 61 00', email: 'zapytania@abedik.com.pl', website: 'https://abedik.com.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy książek w oprawie miękkiej i twardej' },
  // https://kartons.pl/
  { name: 'AS-Kartons', city: 'Dygowo', voivodeship: 'zachodniopomorskie', address: 'ul. Słoneczna 6, 78-113 Dygowo', phone: '+48 94 358 43 08', email: 'drukarnia@kartons.pl', website: 'https://kartons.pl', types: ['offset', 'packaging', 'labels'], description: 'Opakowania kartonowe z nadrukiem; ulotki, kalendarze, wizytówki' },
  // https://drukarniabsprint.pl/
  { name: 'B&S Print', city: 'Goleniów', voivodeship: 'zachodniopomorskie', address: 'Żdżary 16A, 72-100 Goleniów', phone: '+48 91 407 31 65', email: 'biuro@drukarniabsprint.pl', website: 'https://drukarniabsprint.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy i offsetowy: wizytówki, ulotki, katalogi, teczki, notesy, etykiety' },
  // https://praxisprint.eu/
  { name: 'PraxisPrint', city: 'Goleniów', voivodeship: 'zachodniopomorskie', address: 'ul. Prosta 31, Łozienica, 72-100 Goleniów', phone: null, email: 'biuro@praxisprint.eu', website: 'https://praxisprint.eu', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, różne techniki nadruku' },
  // https://poligryf.pl/
  { name: 'Poligryf', city: 'Gryfice', voivodeship: 'zachodniopomorskie', address: 'ul. Wałowa 26, 72-300 Gryfice', phone: '+48 516 213 417', email: 'poligryf.gryfice@gmail.com', website: 'https://poligryf.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, pieczątki, reklama świetlna, znakowanie odzieży' },
  // https://drukarnia-koszalin.pl/
  { name: 'Drukarnia A-Plus', city: 'Koszalin', voivodeship: 'zachodniopomorskie', address: 'ul. Barlickiego 23B, 75-077 Koszalin', phone: '+48 94 716 44 56', email: 'biuro@drukarnia-koszalin.pl', website: 'https://drukarnia-koszalin.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, reklama zewnętrzna, systemy wystawiennicze' },
  // https://ripdruk.pl/
  { name: 'Drukarnia RiP', city: 'Koszalin', voivodeship: 'zachodniopomorskie', address: 'ul. Bajkowa 37, 75-710 Koszalin', phone: '+48 94 340 66 06', email: 'biuro@ripdruk.pl', website: 'https://ripdruk.pl', types: ['offset', 'digital', 'large'], description: 'Druki reklamowe, druk wielkoformatowy, gadżety reklamowe' },
  // https://kolgraf.pl/
  { name: 'Kolgraf', city: 'Połczyn-Zdrój', voivodeship: 'zachodniopomorskie', address: 'ul. Bolesława Chrobrego 50, 78-320 Połczyn-Zdrój', phone: null, email: 'biuro@kolgraf.pl', website: 'https://kolgraf.pl', types: ['offset', 'packaging', 'labels'], description: 'Druk offsetowy i fleksograficzny: etykiety samoprzylepne, kartoniki, opakowania' },
  // https://drukarniacmyk.pl/
  { name: 'Drukarnia CMYK', city: 'Stargard', voivodeship: 'zachodniopomorskie', address: 'Kunowo 69B, 73-110 Stargard', phone: '+48 609 392 880', email: 'biuro@drukarniacmyk.pl', website: 'https://drukarniacmyk.pl', types: ['offset', 'digital', 'large', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, naklejki, oklejanie witryn i pojazdów' },
  // https://drukarnia-opakowania.pl/
  { name: 'Minipak', city: 'Stargard', voivodeship: 'zachodniopomorskie', address: 'ul. Różana 2A, 73-110 Stargard', phone: '+48 698 920 920', email: 'biuro@drukarnia-opakowania.pl', website: 'https://drukarnia-opakowania.pl', types: ['packaging'], description: 'Opakowania kartonowe z nadrukiem dla farmacji, suplementów i kosmetyków' },
  // https://wusi.pl/
  { name: 'WUSI', city: 'Stargard', voivodeship: 'zachodniopomorskie', address: 'ul. gen. Wł. Andersa 3, 73-110 Stargard', phone: '+48 91 482 15 54', email: 'drukarnia@wusi.pl', website: 'https://wusi.pl', types: ['offset', 'digital', 'packaging'], description: 'Drukarnia i kartoniarnia: druk offsetowy i cyfrowy, opakowania kartonowe' },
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
  // https://drukarnia-gamp.szczecin.pl/
  { name: 'Drukarnia GAMP', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Sosnowa 6A, 71-468 Szczecin', phone: '+48 91 423 97 49', email: null, website: 'https://drukarnia-gamp.szczecin.pl', types: ['offset', 'large', 'labels'], description: 'Druk offsetowy i wielkoformatowy, sitodruk, naklejki, etykiety, plakaty' },
  // https://kadruk.pl/kontakt/
  { name: 'Drukarnia KAdruk', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Rapackiego 2, 71-467 Szczecin', phone: '+48 91 439 00 64', email: 'info@kadruk.com.pl', website: 'https://kadruk.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: książki, katalogi, opakowania' },
  // https://www.paw.szczecin.pl/
  { name: 'Drukarnia PAW', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Emila Zegadłowicza 56, 71-370 Szczecin', phone: '+48 91 452 61 98', email: 'paw@paw.szczecin.pl', website: 'https://www.paw.szczecin.pl', types: ['offset', 'digital'], description: 'Druk offsetowy, cyfrowy i sitodruk, introligatornia, uszlachetnianie druków' },
  // https://zapol.com.pl/kontakt/
  { name: 'Drukarnia Zapol', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'al. Piastów 42, 71-062 Szczecin', phone: '+48 91 435 19 00', email: 'biuro@zapol.com.pl', website: 'https://zapol.com.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: książki, katalogi, kalendarze, opakowania' },
  // https://ghg.pl/
  { name: 'Graphic House', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Zyndrama z Maszkowic, 71-024 Szczecin', phone: '+48 91 483 46 76', email: 'ghouse@ghg.pl', website: 'https://ghg.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Druk offsetowy i cyfrowy: katalogi szyte i klejone, publikacje, opakowania' },
  // https://krantom.pl/
  { name: 'Krantom', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Wilcza 1E, 1F, 1G, 71-661 Szczecin', phone: '+48 91 852 49 76', email: 'krantom@krantom.eu', website: 'https://krantom.pl', types: ['large'], description: 'Druk UV LED na szkle i materiałach płaskich, produkcja i montaż reklam, frezowanie CNC' },
  // https://www.krolewicz.com.pl/
  { name: 'Królewicz Drukarnia', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Rapackiego 3/1c, 71-467 Szczecin', phone: null, email: 'druk@krolewicz.com.pl', website: 'https://www.krolewicz.com.pl', types: ['offset', 'digital', 'large', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: etykiety, opakowania, wizytówki, ulotki, plakaty' },
  // https://kserocopy.szczecin.pl/
  { name: 'Kserocopy', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Krzywoustego 63, 70-251 Szczecin', phone: '+48 91 488 11 76', email: 'info@elektro.szczecin.pl', website: 'https://kserocopy.szczecin.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy od ręki, ksero' },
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
  // https://etykietykolorowe.pl/
  { name: 'Drukarnia MGN', city: 'Wałcz', voivodeship: 'zachodniopomorskie', address: 'ul. Nowomiejska 78, 78-600 Wałcz', phone: null, email: 'sekretariat@mgn.com.pl', website: 'https://etykietykolorowe.pl', types: ['labels'], description: 'Etykiety samoprzylepne w druku fleksograficznym na folii i papierze' },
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
  // https://flexocolor.pl/
  { name: 'Flexocolor', city: 'Henryków', voivodeship: 'łódzkie', address: 'Henryków 24, 97-217 Lubochnia', phone: '+48 785 891 994', email: 'office@flexocolor.pl', website: 'https://flexocolor.pl', types: ['digital', 'labels'], description: 'Etykiety samoprzylepne i bezklejowe, termiczne i termotransferowe' },
  // https://etykiety.pl/
  { name: 'Etidruk', city: 'Nowy Glinnik', voivodeship: 'łódzkie', address: 'Nowy Glinnik-Osiedle 17, 97-217 Lubochnia', phone: '+48 44 725 11 11', email: 'etykiety@etykiety.pl', website: 'https://etykiety.pl', types: ['digital', 'labels'], description: 'Etykiety samoprzylepne, banderole i naklejki z logo na zamówienie' },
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
  // https://aniflex.pl/
  { name: 'Aniflex', city: 'Tomaszów Mazowiecki', voivodeship: 'łódzkie', address: null, phone: '+48 44 789 08 00', email: 'biuro@aniflex.pl', website: 'https://aniflex.pl', types: ['digital', 'packaging', 'labels'], description: 'Etykiety samoprzylepne i opakowania: druk cyfrowy, fleksograficzny i hybrydowy' },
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
  // https://drukarnialowiczanka.com/
  { name: 'Drukarnia Łowiczanka', city: 'Łowicz', voivodeship: 'łódzkie', address: 'ul. Nadbzurzańska 19, 99-400 Łowicz', phone: '+48 506 299 542', email: 'druk@sztuka-lowicka.com', website: 'https://drukarnialowiczanka.com', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy i offsetowy: wizytówki, ulotki, plakaty, banery, pieczątki, wielki format' },
  // https://2k.com.pl/
  { name: '2K Drukarnia Opakowań', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Jędrzejowska 13/17, 93-636 Łódź', phone: '+48 514 829 993', email: 'drukarnia@2k.com.pl', website: 'https://2k.com.pl', types: ['digital', 'books', 'packaging'], description: 'Opakowania, pudełka, książki i czasopisma, kalendarze, ekspozytory, druk cyfrowy' },
  // https://akmedruk.pl/
  { name: 'AKME Druk', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Milionowa 21, 93-105 Łódź', phone: '+48 42 684 75 56', email: 'technolog@akmedruk.pl', website: 'https://akmedruk.pl', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy: opakowania, pudełka, oprawa książek, etykiety, ulotki' },
  // https://www.calytendruk.pl/
  { name: 'Cały Ten Druk', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Piekarska 9, 91-314 Łódź', phone: '+48 601 815 657', email: 'handlowy@calytendruk.pl', website: 'https://www.calytendruk.pl', types: ['offset', 'packaging'], description: 'Torby papierowe z nadrukiem, opakowania i pudełka kartonowe' },
  // https://www.colormark.pl/
  { name: 'Colormark', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Szpinakowa 2, 91-341 Łódź', phone: '+48 42 659 47 93', email: 'biuro@colormark.pl', website: 'https://www.colormark.pl', types: ['packaging'], description: 'Produkcja folii i opakowań foliowych, także z nadrukiem' },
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
  // https://www.ietykieta.pl/
  { name: 'iEtykieta', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Polskich Kolei Państwowych 6, 92-402 Łódź', phone: '+48 42 236 31 31', email: null, website: 'https://www.ietykieta.pl', types: ['labels'], description: 'Druk etykiet samoprzylepnych, termicznych i termotransferowych, taśmy termotransferowe' },
  // https://lodzdrukarnia.pl/
  { name: 'Łódź Drukarnia', city: 'Łódź', voivodeship: 'łódzkie', address: null, phone: null, email: 'zamowienia@lodzdrukarnia.pl', website: 'https://lodzdrukarnia.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, plakaty, banery, papier firmowy' },
  // https://www.drukarniabielsko.pl/
  { name: 'Art Line Plus', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'ul. Komorowicka 96, 43-300 Bielsko-Biała', phone: '+48 33 811 03 76', email: null, website: 'https://www.drukarniabielsko.pl', types: ['digital', 'large', 'online'], description: 'Druk cyfrowy HP Indigo: wizytówki z kreatorem online, uszlachetnienia, hot stamping' },
  // https://dialpoland.com/
  { name: 'Dial Poland', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'ul. Kwiatkowskiego 73, 43-300 Bielsko-Biała', phone: '+48 33 471 10 30', email: 'office@dialpoland.com', website: 'https://dialpoland.com', types: ['offset', 'digital'], description: 'Wysokonakładowy druk offsetowy B1: gazetki reklamowe i foldery' },
  // https://drukarnia-augustana.pl/
  { name: 'Drukarnia Augustana', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'plac ks. Marcina Lutra 3, 43-300 Bielsko-Biała', phone: '+48 33 829 92 26', email: 'sekretariat@augustana.com.pl', website: 'https://drukarnia-augustana.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: książki, katalogi, kalendarze, ulotki, plakaty' },
  // https://www.drukarnia.bielsko.pl/
  { name: 'Drukarnia Bielsko', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: null, phone: '+48 33 443 20 60', email: 'poczta@studiodar.pl', website: 'https://www.drukarnia.bielsko.pl', types: ['large', 'online'], description: 'Druk wielkoformatowy i UV: banery, siatki mesh, druk na szkle i płytach' },
  // https://drukarnia-schodowa.pl/
  { name: 'Drukarnia Schodowa', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'ul. Sobieskiego 92, 43-300 Bielsko-Biała', phone: '+48 33 822 07 46', email: 'biuro@drukarnia-schodowa.pl', website: 'https://drukarnia-schodowa.pl', types: ['large'], description: 'Druk banerów, plakatów, naklejek, roll-upów, wizytówek i ulotek' },
  // https://xdruk.com.pl/
  { name: 'Drukarnia Xdruk', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'ul. Krasińskiego 5A/26, 43-300 Bielsko-Biała', phone: '+48 33 816 37 27', email: 'studioartika@interia.pl', website: 'https://xdruk.com.pl', types: ['offset', 'digital', 'large', 'books', 'packaging', 'labels'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: wizytówki, katalogi, opakowania, etykiety' },
  // https://mediagraf.com.pl/
  { name: 'Mediagraf', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'ul. Bałtycka 9, 43-309 Bielsko-Biała', phone: '+48 33 497 00 30', email: 'biuro@mediagraf.com.pl', website: 'https://mediagraf.com.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy, produkcja reklam i gadżetów' },
  // https://www.naklejkibielsko.pl/
  { name: 'NaklejkiBielsko.pl', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'ul. Powstańców Śląskich 9, 43-310 Bielsko-Biała', phone: '+48 33 814 00 44', email: 'biuro@naklejkibielsko.pl', website: 'https://www.naklejkibielsko.pl', types: ['large', 'labels'], description: 'Druk naklejek i wydruków wielkoformatowych: banery, plakaty, szyldy, folie' },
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
  // https://poligram.pl/
  { name: 'Drukarnia Poligram', city: 'Częstochowa', voivodeship: 'śląskie', address: 'ul. Podkolejowa 31, 42-202 Częstochowa', phone: '+48 793 867 032', email: null, website: 'https://poligram.pl', types: ['offset', 'digital', 'large', 'books', 'labels'], description: 'Ulotki, plakaty, foldery, katalogi, kalendarze, książki, etykiety, druk wielkoformatowy' },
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
  // https://eticod.pl/
  { name: 'Eticod', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Grzegorzka 21, 40-309 Katowice', phone: '+48 32 204 66 01', email: 'biuro@eticod.pl', website: 'https://eticod.pl', types: ['digital', 'packaging', 'labels'], description: 'Etykiety samoprzylepne, termokurczliwe i uszlachetniane' },
  // https://graphic.pl/
  { name: 'Graphic', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Bocheńskiego 94, 40-816 Katowice', phone: '+48 32 254 97 73', email: 'graphic@graphic.pl', website: 'https://graphic.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy i cyfrowy, kasetony, litery świetlne, oklejanie samochodów' },
  // https://www.silesiaprint.pl/
  { name: 'Silesia Print', city: 'Katowice', voivodeship: 'śląskie', address: 'al. Roździeńskiego 188, 40-203 Katowice', phone: '+48 32 601 21 81', email: 'biuro@silesiaprint.pl', website: 'https://www.silesiaprint.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy, naklejki, reklama zewnętrzna z montażem' },
  // https://www.skankolor.pl/read/kontakt
  { name: 'Skankolor', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Gliwicka 272-274, 40-862 Katowice', phone: '+48 32 201 16 44', email: 'skankolor@skankolor.pl', website: 'https://www.skankolor.pl', types: ['digital', 'large', 'books'], description: 'Druk cyfrowy arkuszowy i wielkoformatowy: ulotki, foldery, plakaty, naklejki, książki' },
  // https://totudrukarnia.pl/
  { name: 'TOTU Drukarnia', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Pokoju 17/A3, 40-859 Katowice', phone: '+48 510 983 841', email: 'kontakt@totudrukarnia.pl', website: 'https://totudrukarnia.pl', types: ['digital', 'large', 'labels'], description: 'Druk wielkoformatowy: banery, folie, naklejki, tapety, etykiety na rolce' },
  // https://folmi.pl/
  { name: 'Folmi', city: 'Kozy', voivodeship: 'śląskie', address: 'ul. Lipowa 28, 43-340 Kozy', phone: '+48 888 999 201', email: 'biuro@folmi.pl', website: 'https://folmi.pl', types: ['packaging', 'online'], description: 'Worki i opakowania foliowe z nadrukiem, rękawy i taśmy foliowe' },
  // https://www.reklamalubliniec.pl/
  { name: 'Reklama Lubliniec', city: 'Lubliniec', voivodeship: 'śląskie', address: 'ul. Piaskowa 31, 42-700 Lubliniec', phone: '+48 34 353 10 70', email: 'info@reklamalubliniec.pl', website: 'https://www.reklamalubliniec.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia internetowa: wizytówki, ulotki, plakaty, banery, szyldy; druk offsetowy' },
  // https://www.aaprint.pl/
  { name: 'AA Print', city: 'Mikołów', voivodeship: 'śląskie', address: 'ul. Poprzeczna 44, 43-190 Mikołów', phone: '+48 501 686 245', email: 'drukarnia@aaprint.com.pl', website: 'https://www.aaprint.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy, usługi introligatorskie i graficzne' },
  // https://drukarniaraster.pl/start
  { name: 'Drukarnia Raster', city: 'Mikołów', voivodeship: 'śląskie', address: 'ul. Łączna 77, 43-195 Mikołów', phone: '+48 791 016 400', email: 'info@drukarniaraster.pl', website: 'https://drukarniaraster.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, lateksowy i offsetowy, sitodruk, tampodruk, druk DTF' },
  // https://www.pasja.com.pl/pl/
  { name: 'Pasja', city: 'Mikołów', voivodeship: 'śląskie', address: 'ul. Nowy Świat 23a, 43-190 Mikołów', phone: '+48 32 226 07 89', email: null, website: 'https://www.pasja.com.pl', types: ['digital'], description: 'Sitodruk, uszlachetnianie druków, lakier UV, foliowanie, złocenie, efekty specjalne' },
  // https://www.vipprint.pl/maintenance
  { name: 'VipPrint', city: 'Myszków', voivodeship: 'śląskie', address: 'ul. Wyszyńskiego 3, 42-300 Myszków', phone: '+48 509 429 429', email: 'vipprint.pl@gmail.com', website: 'https://www.vipprint.pl', types: ['digital'], description: 'Druk cyfrowy, szyldy, oklejanie pojazdów i witryn, zdjęcia do dokumentów' },
  // https://www.b1.com.pl/
  { name: 'Drukarnia B1', city: 'Mysłowice', voivodeship: 'śląskie', address: null, phone: '+48 32 307 44 88', email: 'biuro@b1.com.pl', website: 'https://www.b1.com.pl', types: ['offset', 'digital', 'online'], description: 'Druk offsetowy i cyfrowy do formatu B1: ulotki, plakaty, wizytówki, papier firmowy' },
  // https://www.polacprint.pl/
  { name: 'Polac Print', city: 'Olsztyn', voivodeship: 'śląskie', address: 'ul. Słowackiego 3, 42-256 Olsztyn', phone: '+48 34 328 51 86', email: 'kontakt@polacprint.pl', website: 'https://www.polacprint.pl', types: ['offset', 'packaging'], description: 'Druk offsetowy i fleksograficzny opakowań' },
  // https://www.udzialowiec.pl/
  { name: 'Udziałowiec', city: 'Olsztyn', voivodeship: 'śląskie', address: 'ul. Narcyzowa 2, 42-256 Olsztyn', phone: '+48 34 328 52 56', email: 'drukarnia@udzialowiec.pl', website: 'https://www.udzialowiec.pl', types: ['offset', 'digital', 'books', 'online'], description: 'Druk offsetowy i cyfrowy, introligatornia: kalendarze, ulotki, plakaty' },
  // https://libeli.pl/
  { name: 'Libeli', city: 'Pyskowice', voivodeship: 'śląskie', address: 'ul. Nasienna 3, 44-120 Pyskowice', phone: '+48 791 985 737', email: 'office@libeli.pl', website: 'https://libeli.pl', types: ['labels'], description: 'Produkcja etykiet i naklejek samoprzylepnych, drukarki etykiet' },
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
  // https://drukarniawiw.com.pl/
  { name: 'Drukarnia W&W', city: 'Sosnowiec', voivodeship: 'śląskie', address: 'ul. Klimontowska 72, 41-200 Sosnowiec', phone: '+48 786 660 607', email: 'kontakt@drukarniawiw.com.pl', website: 'https://drukarniawiw.com.pl', types: ['offset', 'labels'], description: 'Druk etykiet i druk przemysłowy' },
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
  // https://www.anroflexo.pl/
  { name: 'Anro Flexo', city: 'Zawiercie', voivodeship: 'śląskie', address: 'ul. Siewierska 196C, 42-400 Zawiercie', phone: '+48 32 672 42 48', email: 'info@anroflexo.pl', website: 'https://www.anroflexo.pl', types: ['digital', 'packaging', 'labels'], description: 'Druk etykiet papierowych i foliowych na różnych podłożach' },
  // https://axon-sc.pl/
  { name: 'Drukarnia Axon', city: 'Zawiercie', voivodeship: 'śląskie', address: 'ul. J. I. Kraszewskiego, 42-400 Zawiercie', phone: '+48 32 672 29 84', email: null, website: 'https://axon-sc.pl', types: ['offset', 'digital', 'books'], description: 'Druk cyfrowy i offsetowy, introligatornia, oprawa książek, sztancowanie, foliowanie' },
  // https://drukarniazawiercie.pl/
  { name: 'Drukarnia Józef Drukarz', city: 'Zawiercie', voivodeship: 'śląskie', address: 'ul. Blanowska 151, 42-400 Zawiercie', phone: '+48 881 769 738', email: 'reklama@drukarniazawiercie.pl', website: 'https://drukarniazawiercie.pl', types: ['large', 'labels'], description: 'Druk wielkoformatowy, naklejki i etykiety, oznakowanie, systemy wystawiennicze' },
  // https://onlinedruk.eu/
  { name: 'Drukarnia Marken', city: 'Zawiercie', voivodeship: 'śląskie', address: 'ul. Blanowska 23, 42-400 Zawiercie', phone: '+48 605 365 567', email: 'biuro@onlinedruk.eu', website: 'https://onlinedruk.eu', types: ['digital', 'large', 'labels'], description: 'Druk cyfrowy i wielkoformatowy: banery, ulotki, plakaty, naklejki, kalendarze' },
  // https://www.szyld.com.pl/
  { name: 'Szyld.com.pl', city: 'Zawiercie', voivodeship: 'śląskie', address: 'ul. Porębska 40, 42-400 Zawiercie', phone: '+48 32 670 89 06', email: 'szyld@szyld.com.pl', website: 'https://www.szyld.com.pl', types: ['large'], description: 'Druk wielkoformatowy, banery, tablice, ulotki, plakaty, grafika samochodowa' },
  // https://atriapolska.pl/
  { name: 'Atria Polska', city: 'Łąka', voivodeship: 'śląskie', address: 'ul. Cieszyńska 41, 43-241 Łąka', phone: '+48 32 724 19 49', email: 'obslugaklienta@atriapolska.pl', website: 'https://atriapolska.pl', types: ['packaging', 'labels'], description: 'Druk fleksograficzny: etykiety termokurczliwe i samoprzylepne, laminaty, woreczki' },
  // https://makar-print.pl/kontakt/
  { name: 'Makar Print', city: 'Bobrza', voivodeship: 'świętokrzyskie', address: 'ul. Staszica 22, Bobrza, 26-085 Miedziana Góra', phone: '+48 41 317 01 37', email: 'biuro@makar-print.pl', website: 'https://makar-print.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: katalogi, kalendarze, banery, roll-upy' },
  // https://mstudio.pl/
  { name: 'Mstudio', city: 'Busko-Zdrój', voivodeship: 'świętokrzyskie', address: 'ul. Partyzantów 19, 28-100 Busko-Zdrój', phone: '+48 533 153 999', email: 'biuro@mstudio.pl', website: 'https://mstudio.pl', types: ['large'], description: 'Druk wielkoformatowy, banery, ulotki, wizytówki, reklama zewnętrzna' },
  // https://drukarniajedrzejow.pl/
  { name: 'Drukarnia TYPO-DRUK', city: 'Jędrzejów', voivodeship: 'świętokrzyskie', address: 'ul. Mikołaja Reja 4, 28-300 Jędrzejów', phone: '+48 602 592 108', email: 'drukarniatypo@wp.pl', website: 'https://drukarniajedrzejow.pl', types: ['large'], description: 'Usługi poligraficzne, introligatornia, pieczątki, banery, szyldy, sitodruk, ksero' },
  // https://www.copynet.pl/
  { name: 'Copynet', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Źródłowa 14, 25-335 Kielce', phone: '+48 41 344 50 70', email: 'info@copynet.pl', website: 'https://www.copynet.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, znakowanie odzieży, zaproszenia, gadżety' },
  // https://dwareklamy.pl/
  { name: 'DWA', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Stokowa 1a, 25-702 Kielce', phone: '+48 41 347 20 00', email: null, website: 'https://dwareklamy.pl', types: ['digital', 'large'], description: 'Druk cyfrowy i wielkoformatowy, tablice informacyjne, ulotki' },
  // https://apla.net.pl/
  { name: 'Drukarnia Apla', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Sandomierska 89, 25-324 Kielce', phone: '+48 41 344 16 82', email: 'biuro@apla.net.pl', website: 'https://apla.net.pl', types: ['offset', 'digital'], description: 'Druk offsetowy i cyfrowy: wizytówki, teczki, ulotki; introligatornia, uszlachetnianie' },
  // https://duet.kielce.com.pl/kontakt/
  { name: 'Drukarnia DUET', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Górna 11A, 25-415 Kielce', phone: '+48 41 344 42 68', email: 'info@duet.kielce.com.pl', website: 'https://duet.kielce.com.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: katalogi, ulotki, kalendarze, książki, czasopisma' },
  // https://drukarnia.kielce.pl/pl
  { name: 'Drukarnia im. Adama Półtawskiego', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Krakowska 62, 25-701 Kielce', phone: '+48 41 349 50 23', email: null, website: 'https://drukarnia.kielce.pl', types: ['books'], description: 'Druk książek: oprawa miękka, twarda, zeszytowa, spiralna, board book, uszlachetnienia' },
  // https://www.druk-kielce.pl/
  { name: 'Firma Poligraficzna DRUK', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Sandomierska 112, 25-324 Kielce', phone: '+48 41 344 93 26', email: 'drokol@wp.pl', website: 'https://www.druk-kielce.pl', types: ['digital', 'books'], description: 'Druki medyczne i akcydensowe, książki i rejestry dla szpitali i przychodni' },
  // https://opakowania.kieltech.pl/
  { name: 'Kieltech', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Jana Karskiego 2, 25-214 Kielce', phone: '+48 41 361 25 22', email: 'opakowania@kieltech.pl', website: 'https://opakowania.kieltech.pl', types: ['offset', 'packaging', 'online'], description: 'Opakowania i teczki archiwalne z nadrukiem, druk offsetowy, sklep internetowy' },
  // https://www.kolorami.eu/
  { name: 'Kolorami', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Magazynowa 6A, 25-565 Kielce', phone: '+48 41 362 75 74', email: 'biuro@kolorami.eu', website: 'https://www.kolorami.eu', types: ['offset', 'digital', 'large', 'packaging'], description: 'Druk ulotek, kalendarzy, teczek ofertowych, toreb i pudełek z nadrukiem' },
  // https://prokoder.pl/
  { name: 'Prokoder Studio', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Ściegiennego 201, 25-116 Kielce', phone: '+48 883 901 152', email: 'studio@prokoder.pl', website: 'https://prokoder.pl', types: ['offset', 'digital', 'large'], description: 'Kalendarze, druk wielkoformatowy, kasetony, szyldy, oklejanie, gadżety reklamowe' },
  // https://bannerprint.pl/
  { name: 'BannerPrint', city: 'Końskie', voivodeship: 'świętokrzyskie', address: 'Hutnicza 3, 26-200 Końskie', phone: '+48 503 920 910', email: 'biuro@bannerprint.pl', website: 'https://bannerprint.pl', types: ['large', 'online'], description: 'Banery reklamowe, siatki mesh, folie i roll-upy na wymiar' },
  // https://www.drukarnia-piwnik.pl/
  { name: 'Drukarnia Piwnik', city: 'Ostrowiec Świętokrzyski', voivodeship: 'świętokrzyskie', address: 'ul. Klimkiewiczowska 25, 27-400 Ostrowiec Świętokrzyski', phone: '+48 41 265 34 41', email: null, website: 'https://www.drukarnia-piwnik.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy' },
  // https://reklamykielce.com/
  { name: 'Pressgraf', city: 'Piekoszów', voivodeship: 'świętokrzyskie', address: 'ul. Częstochowska 87a, 26-065 Piekoszów', phone: null, email: 'biuro@reklamykielce.com', website: 'https://reklamykielce.com', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy, sitodruk, tampodruk, haft, ulotki, wizytówki, pieczątki' },
  // https://www.tpidruk.pl/
  { name: 'Centrum Druku Pińczów', city: 'Pińczów', voivodeship: 'świętokrzyskie', address: 'Plac Wolności 16, 28-400 Pińczów', phone: '+48 794 617 678', email: 'tpidruk@gmail.com', website: 'https://www.tpidruk.pl', types: ['large'], description: 'Wydruki wielkoformatowe, banery, plakaty, ulotki, naklejki, haft na odzieży' },
  // https://jap.net.pl/
  { name: 'JAP', city: 'Sandomierz', voivodeship: 'świętokrzyskie', address: 'ul. Żeromskiego 19A, 27-600 Sandomierz', phone: '+48 15 832 03 55', email: null, website: 'https://jap.net.pl', types: ['digital', 'large'], description: 'Ulotki, plakaty, wizytówki, banery, szyldy, pieczątki i grawerowanie' },
  // https://www.pisawp.com.pl/
  { name: 'Drukarnia PiS', city: 'Skarżysko-Kamienna', voivodeship: 'świętokrzyskie', address: 'ul. Paryska 73, 26-110 Skarżysko-Kamienna', phone: '+48 41 252 84 40', email: 'pisawp@pisawp.com.pl', website: 'https://www.pisawp.com.pl', types: ['offset', 'digital', 'books', 'labels'], description: 'Druk offsetowy i cyfrowy, krótkie serie, książki, etykiety' },
  // https://copyplus24.pl/
  { name: 'Copy Plus', city: 'Starachowice', voivodeship: 'świętokrzyskie', address: 'ul. Kościelna 20, 27-200 Starachowice', phone: '+48 791 428 350', email: 'biuro@copyplus24.pl', website: 'https://copyplus24.pl', types: ['digital', 'large'], description: 'Druk wielkoformatowy i UV, banery, wizytówki, pieczątki, oklejanie aut' },
  // https://drukarniastarachowice.info-net.com.pl/
  { name: 'DORAND', city: 'Starachowice', voivodeship: 'świętokrzyskie', address: 'ul. marsz. Piłsudskiego 101, 27-200 Starachowice', phone: null, email: 'biuro@dorand.pl', website: 'https://drukarniastarachowice.info-net.com.pl', types: ['large'], description: 'Zakład poligraficzny i wydawnictwo: ulotki reklamowe, pieczątki, druki' },
  // https://logoads.pl/
  { name: 'LOGO', city: 'Staszów', voivodeship: 'świętokrzyskie', address: 'ul. Opatowska 40, 28-200 Staszów', phone: '+48 515 619 351', email: 'kontakt@logoads.pl', website: 'https://logoads.pl', types: ['large'], description: 'Druk wielkoformatowy, banery, oklejanie aut i witryn, szyldy, wizytówki, ulotki' },
  // https://www.pressprint.pl/
  { name: 'PressPrint', city: 'Włoszczowa', voivodeship: 'świętokrzyskie', address: 'ul. Partyzantów 107, 29-100 Włoszczowa', phone: null, email: 'biuro@pressprint.pl', website: 'https://www.pressprint.pl', types: ['large', 'labels'], description: 'Druk ulotek, wizytówek, plakatów, katalogów, etykiet oraz banerów i folii PCV' },
  // https://rbprint.com/
  { name: 'RB Print', city: 'Zagnańsk', voivodeship: 'świętokrzyskie', address: 'ul. Kielecka 3/10, 26-050 Zagnańsk', phone: '+48 500 050 662', email: 'bok@rbprint.com', website: 'https://rbprint.com', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy i cyfrowy, etykiety, instrukcje, opakowania kartonowe' },
];
