/** Baza drukarni. Dane kontaktowe zebrane z oficjalnych stron firm (źródło przy każdym wpisie w komentarzu). */
import type { Printer } from './printers-types';

export const PRINTERS_UPDATED = 'grudzień 2026';

export const PRINTERS: Printer[] = [
  // https://aqrat.pl/kontakt/
  { name: 'Drukarnia AQRAT', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Gorlicka 40, 51-314 Wrocław', phone: '+48 71 781 80 88', email: 'info@aqrat.pl', website: 'https://aqrat.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Opakowania z nadrukiem, druk offsetowy i cyfrowy: katalogi, etykiety, instrukcje' },
  // https://www.drukarniatz.pl/
  { name: 'Drukarnia TŻ', city: 'Wrocław', voivodeship: 'dolnośląskie', address: 'ul. Opolska 18-22, 52-012 Wrocław', phone: '+48 71 341 59 90', email: 'biuro@drukarniatz.pl', website: 'https://www.drukarniatz.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy, flekso i cyfrowy: opakowania kartonowe, etykiety, kalendarze, katalogi' },
  // https://abedik.pl/kontakt/
  { name: 'Drukarnia Abedik', city: 'Bydgoszcz', voivodeship: 'kujawsko-pomorskie', address: 'ul. Glinki 84, 85-861 Bydgoszcz', phone: '+48 52 370 07 10', email: 'info@abedik.pl', website: 'https://abedik.pl', types: ['offset', 'books', 'packaging', 'labels'], description: 'Druk offsetowy: albumy, książki, katalogi, etykiety, opakowania, kalendarze' },
  // https://www.pozkal.pl/kontakt.html
  { name: 'Drukarnia Pozkal', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Cegielna 10/12, 88-100 Inowrocław', phone: '+48 52 354 27 00', email: 'sekretariat@pozkal.pl', website: 'https://www.pozkal.pl', types: ['offset', 'digital', 'books'], description: 'Drukarnia dziełowa: druk offsetowy i cyfrowy książek, oprawa twarda i miękka' },
  // https://totem.com.pl/kontakt/
  { name: 'Drukarnia Totem', city: 'Inowrocław', voivodeship: 'kujawsko-pomorskie', address: 'ul. Jacewska 89, 88-100 Inowrocław', phone: '+48 52 354 00 40', email: 'kontakt@totem.com.pl', website: 'https://totem.com.pl', types: ['digital', 'books'], description: 'Cyfrowa drukarnia książek: oprawa twarda, miękka, spiralowa i zintegrowana' },
  // https://drukarnia-baccarat.pl/kontakt/
  { name: 'Drukarnia Baccarat', city: 'Lublin', voivodeship: 'lubelskie', address: 'ul. Raszyńska 37-39, 20-780 Lublin', phone: '+48 81 527 49 59', email: 'biuro@drukarnia-baccarat.pl', website: 'https://drukarnia-baccarat.pl', types: ['offset', 'books'], description: 'Druk offsetowy: książki, czasopisma, katalogi, foldery, ulotki, plakaty' },
  // https://www.chroma.pl/pl/kontakt
  { name: 'Drukarnia Chroma', city: 'Żary', voivodeship: 'lubuskie', address: 'ul. Przemysłowa 5, 68-200 Żary', phone: '+48 68 477 21 00', email: 'online@chroma.pl', website: 'https://www.chroma.pl', types: ['offset', 'large', 'labels', 'online'], description: 'Drukarnia internetowa: ulotki, plakaty, katalogi, kalendarze, etykiety, banery' },
  // https://sonar.pl/kontakt
  { name: 'Drukarnia Sonar', city: 'Gorzów Wielkopolski', voivodeship: 'lubuskie', address: 'ul. Kostrzyńska 89, 66-400 Gorzów Wielkopolski', phone: '+48 95 725 04 70', email: 'biuro@sonar.pl', website: 'https://sonar.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy, wielkoformatowy i UV, nadruki na koszulkach' },
  // https://dreamprint.pl/kontakt/
  { name: 'DreamPrint', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. 11 Listopada 22 lok. 7, 03-436 Warszawa', phone: '+48 22 619 07 91', email: 'biuro@dreamprint.pl', website: 'https://dreamprint.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy; introligatornia i uszlachetnienia' },
  // https://drukarniafortuny.pl/kontakt
  { name: 'Drukarnia Fortuny', city: 'Ożarów Mazowiecki', voivodeship: 'mazowieckie', address: 'ul. Robotnicza 12, 05-850 Ożarów Mazowiecki', phone: '+48 22 468 02 62', email: 'kontakt@drukarniafortuny.pl', website: 'https://drukarniafortuny.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Drukarnia internetowa: kalendarze, naklejki, wizytówki, plakaty, reklama zewnętrzna' },
  // https://drukarniaperfekt.pl/kontakt/
  { name: 'Drukarnia Perfekt', city: 'Warszawa', voivodeship: 'mazowieckie', address: 'ul. Połczyńska 99, 01-303 Warszawa', phone: '+48 22 665 86 94', email: 'drukarnia@drukarniaperfekt.pl', website: 'https://drukarniaperfekt.pl', types: ['offset', 'books'], description: 'Druk arkuszowy w dużych nakładach: książki, katalogi, foldery, ulotki, plakaty' },
  // https://megraf.pl/
  { name: 'Megraf', city: 'Brwinów', voivodeship: 'mazowieckie', address: 'ul. Orzeszkowej 1, 05-840 Brwinów', phone: '+48 22 729 63 20', email: 'megraf@megraf.pl', website: 'https://megraf.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy (także LED UV), cyfrowy i wielkoformatowy; introligatornia' },
  // https://cdgraf.pl/kontakt/
  { name: 'Centrum Druku GRAF', city: 'Węgrzce', voivodeship: 'małopolskie', address: 'ul. Zapole 4, 32-086 Węgrzce', phone: '+48 12 285 74 99', email: 'biuro@cdgraf.pl', website: 'https://cdgraf.pl', types: ['offset', 'books'], description: 'Druk offsetowy: książki, albumy, czasopisma, katalogi, broszury, kalendarze' },
  // https://www.gomeo.com.pl/kontakt
  { name: 'Drukarnia Gomeo', city: 'Kraków', voivodeship: 'małopolskie', address: 'ul. Na Zakolu Wisły 12A, 30-729 Kraków', phone: '+48 12 340 47 30', email: 'biuro@gomeo.com.pl', website: 'https://www.gomeo.com.pl', types: ['offset', 'digital', 'large', 'online'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy; zamówienia przez sklep internetowy' },
  // https://www.dkh.com.pl/kontakt
  { name: 'Drukarnia Know-How', city: 'Modlnica', voivodeship: 'małopolskie', address: 'ul. Podchruście 17, 32-085 Modlnica', phone: '+48 12 622 85 60', email: null, website: 'https://www.dkh.com.pl', types: ['offset', 'books', 'packaging'], description: 'Druk offsetowy: katalogi, książki, czasopisma, akcydensy, opakowania kartonowe' },
  // https://opolgraf.com.pl/kontakt/
  { name: 'Opolgraf', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Niedziałkowskiego 8-12, 45-085 Opole', phone: '+48 77 454 52 44', email: null, website: 'https://opolgraf.com.pl', types: ['offset', 'books'], description: 'Drukarnia dziełowa: książki w oprawie miękkiej i twardej, czasopisma, akcydensy' },
  // https://www.wideprint.pl/kontakt/
  { name: 'WidePrint', city: 'Opole', voivodeship: 'opolskie', address: 'ul. Borysławska 2, 45-316 Opole', phone: '+48 77 541 84 45', email: 'biuro@wideprint.pl', website: 'https://www.wideprint.pl', types: ['offset', 'digital', 'large'], description: 'Druk wielkoformatowy, offsetowy i cyfrowy: banery, siatki, folie, ulotki, katalogi' },
  // https://drukarnia.geokart.com.pl/kontakt/
  { name: 'Drukarnia Geokart-International', city: 'Krasne', voivodeship: 'podkarpackie', address: 'Krasne 178A, 36-007 Krasne', phone: '+48 607 642 693', email: 'drukarnia@geokart.com.pl', website: 'https://drukarnia.geokart.com.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: mapy, książki, albumy, czasopisma, katalogi, kalendarze' },
  // https://www.multidruk.pl/kontakt.html
  { name: 'Drukarnia Multidruk', city: 'Rzeszów', voivodeship: 'podkarpackie', address: 'ul. T. Boya-Żeleńskiego 23, 35-105 Rzeszów', phone: '+48 17 863 36 54', email: 'info@multidruk.pl', website: 'https://www.multidruk.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: ulotki, foldery, katalogi, notesy, kalendarze' },
  // https://spidruk.pl/kontakt/
  { name: 'Drukarnia Spidruk', city: 'Rzeszów', voivodeship: 'podkarpackie', address: 'ul. T. Boya-Żeleńskiego 16, 35-105 Rzeszów', phone: '+48 17 857 57 35', email: 'biuro@spidruk.pl', website: 'https://spidruk.pl', types: ['offset', 'digital', 'large', 'books'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: foldery, katalogi, książki, etykiety' },
  // https://all-druk.pl/kontakt
  { name: 'All-Druk', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Gen. W. Andersa 38, 15-113 Białystok', phone: '+48 85 732 19 30', email: 'druk@all-druk.pl', website: 'https://all-druk.pl', types: ['offset', 'digital', 'books', 'packaging', 'labels'], description: 'Druk cyfrowy i offsetowy: książki, katalogi, kalendarze, etykiety, opakowania kartonowe' },
  // https://www.bzgraf.pl/kontakt/
  { name: 'Białostockie Zakłady Graficzne (BZGraf)', city: 'Białystok', voivodeship: 'podlaskie', address: 'Aleja 1000-lecia Państwa Polskiego 2, 15-111 Białystok', phone: '+48 85 675 29 06', email: 'dyrekcja@bzgraf.pl', website: 'https://www.bzgraf.pl', types: ['offset', 'books'], description: 'Druk offsetowy i oprawa książek: oprawa twarda, miękka i zintegrowana' },
  // https://interdruk.pl/kontakt
  { name: 'Inter Druk', city: 'Białystok', voivodeship: 'podlaskie', address: 'ul. Dolistowska 5, 15-197 Białystok', phone: '+48 85 676 99 40', email: null, website: 'https://interdruk.pl', types: ['offset', 'digital', 'large', 'packaging'], description: 'Druk offsetowy opakowań: kosmetyczne, spożywcze, farmaceutyczne; displaye i standy' },
  // https://drukarniabaltycka.com.pl/kontakt/
  { name: 'Drukarnia Bałtycka', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Wosia Budzysza 7, 80-612 Gdańsk', phone: '+48 603 433 151', email: null, website: 'https://drukarniabaltycka.com.pl', types: ['offset'], description: 'Druk rolowy heat-set: gazety, czasopisma, katalogi, materiały reklamowe' },
  // https://misiuro.pl/
  { name: 'Drukarnia Misiuro', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Gdańska 29, 80-518 Gdańsk', phone: '+48 58 342 26 18', email: 'biuro@misiuro.pl', website: 'https://misiuro.pl', types: ['offset', 'digital', 'books', 'labels'], description: 'Druk offsetowy do B1 i cyfrowy do A3+: ulotki, plakaty, katalogi, kalendarze, książki' },
  // https://normex.pl/kontakt-drukarnia-gdansk/
  { name: 'Drukarnia Normex', city: 'Gdańsk', voivodeship: 'pomorskie', address: 'ul. Geodetów 8, 80-298 Gdańsk', phone: '+48 58 341 04 83', email: 'biuro@normex.pl', website: 'https://normex.pl', types: ['offset', 'books', 'labels'], description: 'Druk offsetowy: książki, katalogi, czasopisma, kalendarze, etykiety, akcydensy' },
  // https://gutgraf.pl/kontakt/
  { name: 'Drukarnia Gutgraf', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Bałtycka 131, 10-176 Olsztyn', phone: '+48 89 523 81 01', email: 'gutgraf@gutgraf.pl', website: 'https://gutgraf.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy, druk i oprawa książek, foldery, katalogi, ulotki' },
  // https://sprecograf.pl/kontakt/
  { name: 'Drukarnia Spręcograf', city: 'Spręcowo', voivodeship: 'warmińsko-mazurskie', address: 'Spręcowo 17 A, 11-001 Dywity', phone: '+48 89 512 00 92', email: 'druk@sprecograf.pl', website: 'https://sprecograf.pl', types: ['offset', 'digital', 'books', 'packaging'], description: 'Druk offsetowy i cyfrowy: książki, kalendarze, opakowania, ulotki, katalogi' },
  // https://www.ozgraf.com.pl/kontakt/
  { name: 'OZGraf Olsztyńskie Zakłady Graficzne', city: 'Olsztyn', voivodeship: 'warmińsko-mazurskie', address: 'ul. Towarowa 2, 10-417 Olsztyn', phone: '+48 89 533 43 80', email: 'ozgraf@ozgraf.com.pl', website: 'https://www.ozgraf.com.pl', types: ['offset', 'books'], description: 'Druk offsetowy i oprawa książek: twarda, zintegrowana, miękka i zeszytowa' },
  // https://drukarnia.edica.pl/kontakt/
  { name: 'Drukarnia Edica', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Forteczna 3, 61-362 Poznań', phone: '+48 61 653 03 03', email: null, website: 'https://drukarnia.edica.pl', types: ['books'], description: 'Druk i oprawa książek: oprawa twarda i broszurowa, komiksy, książki dla dzieci' },
  // https://www.empir.poznan.pl/
  { name: 'Drukarnia Empir', city: 'Poznań', voivodeship: 'wielkopolskie', address: 'ul. Sczanieckiej 14a, 60-216 Poznań', phone: '+48 61 865 33 72', email: 'empir@empir.poznan.pl', website: 'https://www.empir.poznan.pl', types: ['offset', 'large', 'books', 'packaging'], description: 'Druk offsetowy: katalogi, foldery, książki, kalendarze, ulotki, opakowania' },
  // https://pawdruk.pl/kontakt/
  { name: 'Paw Druk', city: 'Suchy Las', voivodeship: 'wielkopolskie', address: 'ul. Obornicka 49A, 62-002 Suchy Las', phone: '+48 61 843 38 10', email: 'biuro@pawdruk.pl', website: 'https://pawdruk.pl', types: ['offset', 'digital', 'packaging', 'labels'], description: 'Druk offsetowy, cyfrowy, UV i sitodruk: opakowania, etykiety, druki reklamowe' },
  // https://booksfactory.pl/kontakt
  { name: 'Books Factory', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Cukrowa 22, 71-004 Szczecin', phone: '+48 91 886 22 60', email: 'info@booksfactory.pl', website: 'https://booksfactory.pl', types: ['digital', 'books', 'online'], description: 'Drukarnia cyfrowa online: druk książek' },
  // https://kadruk.pl/kontakt/
  { name: 'Drukarnia KAdruk', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'ul. Rapackiego 2, 71-467 Szczecin', phone: '+48 91 439 00 64', email: 'info@kadruk.com.pl', website: 'https://kadruk.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: książki, katalogi, opakowania' },
  // https://zapol.com.pl/kontakt/
  { name: 'Drukarnia Zapol', city: 'Szczecin', voivodeship: 'zachodniopomorskie', address: 'al. Piastów 42, 71-062 Szczecin', phone: '+48 91 435 19 00', email: 'biuro@zapol.com.pl', website: 'https://zapol.com.pl', types: ['offset', 'digital', 'large', 'books', 'packaging'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: książki, katalogi, kalendarze, opakowania' },
  // https://www.arsa.net.pl/kontakt.html
  { name: 'Drukarnia ARSA', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Pojezierska 90, 91-341 Łódź', phone: '+48 42 633 02 52', email: 'arsa@arsa.net.pl', website: 'https://www.arsa.net.pl', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy: ulotki, plakaty, katalogi, książki, banery' },
  // https://www.azymut.pl/drukarnia/
  { name: 'Drukarnia Azymut', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Senatorska 31, 93-192 Łódź', phone: '+48 42 680 44 93', email: 'drukarnia@azymut.pl', website: 'https://www.azymut.pl/drukarnia', types: ['digital', 'books'], description: 'Druk cyfrowy książek i podręczników, nakłady do kilku tysięcy egzemplarzy' },
  // https://grupaoficyna.eu/kontakt/
  { name: 'Grupa Oficyna', city: 'Łódź', voivodeship: 'łódzkie', address: 'ul. Przędzalniana 99, 93-114 Łódź', phone: '+48 42 684 38 73', email: 'info@grupaoficyna.eu', website: 'https://grupaoficyna.eu', types: ['offset', 'digital', 'large'], description: 'Druk offsetowy, cyfrowy i wielkoformatowy; także znakowanie i usługi reklamowe' },
  // https://drukarnia-augustana.pl/
  { name: 'Drukarnia Augustana', city: 'Bielsko-Biała', voivodeship: 'śląskie', address: 'plac ks. Marcina Lutra 3, 43-300 Bielsko-Biała', phone: '+48 33 829 92 26', email: 'sekretariat@augustana.com.pl', website: 'https://drukarnia-augustana.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: książki, katalogi, kalendarze, ulotki, plakaty' },
  // https://www.skankolor.pl/read/kontakt
  { name: 'Skankolor', city: 'Katowice', voivodeship: 'śląskie', address: 'ul. Gliwicka 272-274, 40-862 Katowice', phone: '+48 32 201 16 44', email: 'skankolor@skankolor.pl', website: 'https://www.skankolor.pl', types: ['digital', 'large', 'books'], description: 'Druk cyfrowy arkuszowy i wielkoformatowy: ulotki, foldery, plakaty, naklejki, książki' },
  // https://duet.kielce.com.pl/kontakt/
  { name: 'Drukarnia DUET', city: 'Kielce', voivodeship: 'świętokrzyskie', address: 'ul. Górna 11A, 25-415 Kielce', phone: '+48 41 344 42 68', email: 'info@duet.kielce.com.pl', website: 'https://duet.kielce.com.pl', types: ['offset', 'digital', 'books'], description: 'Druk offsetowy i cyfrowy: katalogi, ulotki, kalendarze, książki, czasopisma' },
  // https://makar-print.pl/kontakt/
  { name: 'Makar Print', city: 'Bobrza', voivodeship: 'świętokrzyskie', address: 'ul. Staszica 22, Bobrza, 26-085 Miedziana Góra', phone: '+48 41 317 01 37', email: 'biuro@makar-print.pl', website: 'https://makar-print.pl', types: ['offset', 'digital', 'large'], description: 'Druk cyfrowy, offsetowy i wielkoformatowy: katalogi, kalendarze, banery, roll-upy' },
];
