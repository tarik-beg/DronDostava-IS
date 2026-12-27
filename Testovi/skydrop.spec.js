// Testni scenariji TC-01 do TC-13 za Prototip/index.html
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const PROTOTIP = pathToFileURL(path.join(__dirname, '..', 'Prototip', 'index.html')).href;

const ISPRAVAN_UNOS = {
  'Ime': 'Haris', 'Prezime': 'Alić', 'Telefon': '+387 61 555 014', 'Adresa isporuke': 'Grbavička 14',
  'Težina': '0,8', 'Dužina': '20', 'Širina': '15', 'Visina': '10',
};

/* ---- Pomoćne funkcije ---- */

// Ispisuje vrijednost pročitanu sa stranice. Iz ovog ispisa je popunjen stvarni rezultat u dokumentu Testni scenariji.md.
const zapis = (naziv, vrijednost) => console.log(`${test.info().title.slice(0, 5)} | ${naziv}: ${vrijednost}`);

async function prijava(page, korisnickoIme) {
  await page.getByLabel('Korisničko ime').fill(korisnickoIme);
  await page.getByLabel('Lozinka').fill('skydrop');
  await page.getByRole('button', { name: 'Prijavi se' }).click();
  await expect(page.getByText('Odjava')).toBeVisible();
}

async function odjava(page) {
  await page.getByText('Odjava').click();
  await expect(page.getByRole('heading', { name: 'Prijava' })).toBeVisible();
}

// Naziv polja mora odgovarati u cijelosti, jer npr. „Ime“ postoji i u drugim nazivima
const polje = (page, naziv) => page.getByRole('textbox', { name: naziv, exact: true }).or(page.getByRole('combobox', { name: naziv, exact: true }));

async function otvoriIPopuniNarudzbu(page, izmjene = {}) {
  await page.getByRole('navigation').getByRole('link', { name: 'Nova narudžba' }).click();
  for (const [naziv, vrijednost] of Object.entries({ ...ISPRAVAN_UNOS, ...izmjene })) await polje(page, naziv).fill(vrijednost);
  await page.getByRole('radio', { name: 'Lijekovi' }).check();
}

const dugmePosalji = page => page.getByRole('button', { name: 'Pošalji narudžbu' });
const redovi = page => page.locator('tbody tr');
const red = (page, broj) => redovi(page).filter({ hasText: broj });

/* ---- Prije i poslije svakog testa ---- */

test.beforeEach(async ({ page }) => {
  await page.goto(PROTOTIP);
  await page.getByRole('link', { name: 'Vrati početne podatke' }).click();
  await expect(page.getByRole('heading', { name: 'Prijava' })).toBeVisible();
});

test.afterEach(async ({ page }, testInfo) => {
  await page.screenshot({ path: path.join(__dirname, 'screenshotovi', testInfo.title.slice(0, 5) + '.png'), fullPage: true });
});

/* ---- Scenariji ---- */

test('TC-01 Ispravan unos, hitna pošiljka', async ({ page }) => {
  await prijava(page, 'selma.begic');
  await otvoriIPopuniNarudzbu(page);
  await page.getByRole('checkbox', { name: 'Hitna pošiljka' }).check();
  await dugmePosalji(page).click();

  await expect(page.getByText('Narudžba N-4822 je prihvaćena.')).toBeVisible();
  await expect(red(page, 'N-4822').getByText('nova', { exact: true })).toBeVisible();
  zapis('red kod partnera', (await red(page, 'N-4822').innerText()).replace(/\s+/g, ' '));

  await odjava(page);
  await prijava(page, 'lejla.softic');
  await expect(red(page, 'N-4822').getByText('nova', { exact: true })).toBeVisible();
  const lista = (await redovi(page).allInnerTexts()).map(t => ({ broj: t.match(/N-\d+/)[0], hitna: /hitna/.test(t) }));
  zapis('redoslijed kod dispečera', lista.map(n => n.broj + (n.hitna ? ' (hitna)' : '')).join(', '));
  const mjesto = lista.findIndex(n => n.broj === 'N-4822');
  const prvaNehitna = lista.findIndex(n => !n.hitna);
  expect(prvaNehitna).toBeGreaterThan(-1);
  expect(mjesto).toBeLessThan(prvaNehitna);
});

test('TC-02 Prazni telefon i težina', async ({ page, context }) => {
  await prijava(page, 'selma.begic');
  await otvoriIPopuniNarudzbu(page, { 'Telefon': '', 'Težina': '' });
  await dugmePosalji(page).click();

  const poruke = page.locator('form .greska:visible');
  await expect(poruke).toHaveText(['Unesite telefon primaoca.', 'Unesite težinu pošiljke.']);
  zapis('poruke', (await poruke.allInnerTexts()).join(' '));

  const ocekivano = { ...ISPRAVAN_UNOS, 'Telefon': '', 'Težina': '' };
  for (const [naziv, vrijednost] of Object.entries(ocekivano)) await expect(polje(page, naziv)).toHaveValue(vrijednost);
  await expect(page.getByRole('radio', { name: 'Lijekovi' })).toBeChecked();
  zapis('unos', (await Promise.all(Object.keys(ocekivano).map(async n => `${n}=${await polje(page, n).inputValue()}`))).join(', '));

  // Lista se provjerava u drugoj kartici, da obrazac s porukama ostane otvoren
  const kartica = await context.newPage();
  await kartica.goto(PROTOTIP + '#/moje-narudzbe');
  await expect(redovi(kartica)).toHaveCount(5);
  await expect(red(kartica, 'N-4822')).toHaveCount(0);
  zapis('narudžbe partnera', (await redovi(kartica).locator('td:first-child b').allInnerTexts()).join(', '));
  await kartica.close();
});

test('TC-03 Težina 3,1 kg', async ({ page }) => {
  await prijava(page, 'selma.begic');
  await otvoriIPopuniNarudzbu(page, { 'Težina': '3,1' });
  await dugmePosalji(page).click();

  await expect(page.getByRole('heading', { name: 'Narudžba N-4822' })).toBeVisible();
  await expect(page.getByText('odbijena', { exact: true })).toBeVisible();
  await expect(page.getByText('Težina 3,1 kg prelazi dozvoljenih 2,5 kg', { exact: true })).toBeVisible();
  zapis('status', await page.locator('h1 + .oznaka').innerText());
  zapis('razlog', await page.locator('.baner b').innerText());

  await page.getByRole('link', { name: 'Ispravi i pošalji ponovo' }).click();
  const ocekivano = { ...ISPRAVAN_UNOS, 'Težina': '3,1', 'Adresa preuzimanja': 'Zmaja od Bosne 8, Sarajevo', 'Željeni datum': '22.12.2026.', 'Željeno vrijeme': 'Što prije' };
  for (const [naziv, vrijednost] of Object.entries(ocekivano)) await expect(polje(page, naziv)).toHaveValue(vrijednost);
  await expect(page.getByRole('radio', { name: 'Lijekovi' })).toBeChecked();
  zapis('preneseni podaci', (await Promise.all(Object.keys(ocekivano).map(async n => `${n}=${await polje(page, n).inputValue()}`))).join(', '));
});

test('TC-04 Težina 2,5 kg', async ({ page }) => {
  await prijava(page, 'selma.begic');
  await otvoriIPopuniNarudzbu(page, { 'Težina': '2,5' });
  await dugmePosalji(page).click();

  await expect(page.getByText('Narudžba N-4822 je prihvaćena.')).toBeVisible();
  await expect(red(page, 'N-4822').getByText('nova', { exact: true })).toBeVisible();
  zapis('red kod partnera', (await red(page, 'N-4822').innerText()).replace(/\s+/g, ' '));
});

test('TC-05 Dvostruki klik na slanje', async ({ page }) => {
  await prijava(page, 'selma.begic');
  await otvoriIPopuniNarudzbu(page);
  await dugmePosalji(page).dblclick();

  await expect(page.getByText('Narudžba N-4822 je prihvaćena.')).toBeVisible();
  await page.waitForTimeout(1000); // vrijeme u kojem bi se pojavila druga narudžba
  await expect(red(page, 'N-4822')).toHaveCount(1);
  await expect(red(page, 'N-4823')).toHaveCount(0);
  const nove = await page.evaluate(() => JSON.parse(localStorage.getItem('skydrop')).narudzbe.map(n => n.broj).filter(b => b > 'N-4821'));
  expect(nove).toEqual(['N-4822']);
  zapis('nove narudžbe u podacima', nove.join(', '));
  zapis('narudžbe partnera', (await redovi(page).locator('td:first-child b').allInnerTexts()).join(', '));
});

test('TC-06 Dodjela drona za N-4821', async ({ page }) => {
  await prijava(page, 'lejla.softic');
  const panel = page.locator('.dodjela');
  const prijedlog = page.locator('.prijedlog');
  await expect(panel.getByRole('heading', { name: 'Dodjela drona za N-4821' })).toBeVisible();
  await expect(prijedlog.getByText('SD-07', { exact: true })).toBeVisible();
  await expect(prijedlog.getByText('86 %, potrebno 34 %', { exact: true })).toBeVisible();
  await expect(prijedlog.getByText('14:21', { exact: true })).toBeVisible();
  zapis('prijedlog za N-4821', (await prijedlog.innerText()).replace(/\s+/g, ' '));

  await page.getByRole('button', { name: 'Potvrdi dodjelu SD-07' }).click();
  await expect(red(page, 'N-4821').getByText('dodijeljena', { exact: true })).toBeVisible();
  await expect(page.locator('tr[aria-selected="true"]')).toHaveCount(1);
  await expect(page.locator('tr[aria-selected="true"]')).toContainText('N-4815');
  await expect(panel.getByRole('heading', { name: 'Dodjela drona za N-4815' })).toBeVisible();
  await expect(prijedlog.getByText('SD-02', { exact: true })).toBeVisible();
  zapis('red N-4821', (await red(page, 'N-4821').innerText()).replace(/\s+/g, ' '));
  zapis('izabrana', await panel.getByRole('heading').innerText());
  zapis('prijedlog za N-4815', (await prijedlog.innerText()).replace(/\s+/g, ' '));
});

test('TC-07 Izvještaj za Apoteku Begić, prošli mjesec', async ({ page }) => {
  await prijava(page, 'emir.hadzic');
  await page.getByRole('radio', { name: /Dostave po partneru/ }).check();
  await page.getByRole('button', { name: 'Prošli mjesec' }).click();
  await page.getByRole('combobox', { name: 'Partner' }).selectOption('Apoteka Begić');
  await page.getByRole('button', { name: 'Prikaži izvještaj' }).click();

  await expect(page.getByRole('heading', { name: 'Dostave po partneru' })).toBeVisible();
  await expect(page.getByText('Apoteka Begić, od 01.11.2026. do 30.11.2026.')).toBeVisible();
  const pokazatelj = naziv => page.locator('dt', { hasText: new RegExp(`^${naziv}$`) }).locator('+ dd');
  const ocekivano = { 'Ukupno': '10', 'Isporučeno': '8', 'U roku': '7 (87,5 %)', 'Odbijeno': '1', 'Otkazano': '1' };
  for (const [naziv, vrijednost] of Object.entries(ocekivano)) {
    await expect(pokazatelj(naziv)).toHaveText(vrijednost);
    zapis(naziv, await pokazatelj(naziv).innerText());
  }
  await expect(redovi(page)).toHaveCount(10);
  zapis('redova u tabeli', await redovi(page).count());
});

test('TC-08 Pristup dispečera', async ({ page }) => {
  await prijava(page, 'lejla.softic');
  const stavke = page.getByRole('navigation').getByRole('link');
  await expect(stavke).toHaveCount(2);
  await expect(stavke.locator('span:first-child')).toHaveText(['Narudžbe', 'Problematične dostave']);
  zapis('stavke menija', (await stavke.locator('span:first-child').allInnerTexts()).join(', '));

  await page.getByRole('link', { name: 'Problematične dostave' }).click();
  await expect(page.getByText('Statičan prikaz')).toBeVisible();
  await page.goto(PROTOTIP + '#/nova-narudzba');
  await expect(page.getByText('Nemate pristup toj stranici.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Narudžbe', exact: true })).toBeVisible();
  expect(page.url()).toBe(PROTOTIP + '#/narudzbe');
  zapis('adresa i poruka', page.url().split('/').pop() + ', ' + await page.getByRole('alert').innerText());
});

/* ---- Potvrda o dostavi i izvještaji ---- */

const pokazateljIzvjestaja = (page, naziv) => page.locator('dt', { hasText: new RegExp(`^${naziv}$`) }).locator('+ dd');
const celije = redoviTabele => redoviTabele.evaluateAll(l => l.map(r => [...r.cells].map(c => c.innerText.replace(/\s+/g, ' ').trim())));

// Period ostaje „Prošli mjesec“ (novembar 2026), kako je zadano na ekranu
async function prikaziIzvjestaj(page, vrsta, izbor = {}) {
  await page.getByRole('radio', { name: vrsta }).check();
  for (const [naziv, vrijednost] of Object.entries(izbor)) await page.getByRole('combobox', { name: naziv }).selectOption(vrijednost);
  await page.getByRole('button', { name: 'Prikaži izvještaj' }).click();
}

async function provjeriPokazatelje(page, ocekivano) {
  for (const [naziv, vrijednost] of Object.entries(ocekivano)) {
    await expect(pokazateljIzvjestaja(page, naziv)).toHaveText(vrijednost);
    zapis(naziv, await pokazateljIzvjestaja(page, naziv).innerText());
  }
}

test('TC-09 Potvrda o dostavi za N-4774', async ({ page }) => {
  await prijava(page, 'selma.begic');
  await page.goto(PROTOTIP + '#/potvrda/N-4821'); // nije isporučena, pa nema potvrdu
  await expect(page.getByText('Nemate pristup toj stranici.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Moje narudžbe' })).toBeVisible();
  expect(page.url()).toBe(PROTOTIP + '#/moje-narudzbe');
  zapis('potvrda za N-4821', page.url().split('/').pop() + ', ' + await page.getByRole('alert').innerText());

  await red(page, 'N-4774').getByRole('link', { name: 'Potvrda' }).click();
  await expect(page.getByRole('heading', { name: 'Potvrda o izvršenoj dostavi' })).toBeVisible();
  expect(page.url()).toBe(PROTOTIP + '#/potvrda/N-4774');
  const potvrda = await celije(redovi(page));
  expect(potvrda).toEqual([
    ['Broj potvrde / narudžbe', 'P-4774 / N-4774'],
    ['Partner / primalac', 'Apoteka Begić / Haris Alić'],
    ['Adresa isporuke', 'Grbavička 14, Sarajevo'],
    ['Vrijeme dostave', '21.12.2026. 17:41'],
    ['Dron / operater', 'SD-07 / Adnan Delić'],
    ['Potvrde', 'Kupac: da | Operater: da'],
    ['Napomena', '—'],
  ]);
  for (const [polje, vrijednost] of potvrda) zapis(polje, vrijednost);
});

test('TC-10 Mjesečni obračun za Apoteku Begić', async ({ page }) => {
  await prijava(page, 'emir.hadzic');
  await prikaziIzvjestaj(page, 'Mjesečni obračun po partneru', { 'Mjesec': 'oktobar 2026.', 'Partner': 'Apoteka Begić' });
  await expect(page.getByText('Za izabrani period nema podataka.')).toBeVisible();
  expect(page.url()).toBe(PROTOTIP + '#/izvjestaji');
  zapis('oktobar', await page.getByRole('alert').innerText());

  // Isti mjesec, drugi partner: broj obračuna mora biti drugačiji
  await prikaziIzvjestaj(page, 'Mjesečni obračun po partneru', { 'Mjesec': 'novembar 2026.', 'Partner': 'Restoran Kibla' });
  await expect(page.getByRole('heading', { name: 'Mjesečni obračun dostava' })).toBeVisible();
  await provjeriPokazatelje(page, { 'Partner': 'Restoran Kibla', 'Obračun br.': 'O-2026-11-04' });
  await expect(redovi(page)).toHaveCount(3);
  expect(await celije(page.locator('tfoot tr'))).toEqual([['UKUPNO', 'Broj dostava: 3', '', '22,50 KM']]);
  zapis('zadnji red', (await celije(page.locator('tfoot tr')))[0].filter(Boolean).join(', '));

  await page.getByRole('main').getByRole('link', { name: 'Izvještaji i obračun' }).click();
  await prikaziIzvjestaj(page, 'Mjesečni obračun po partneru', { 'Mjesec': 'novembar 2026.', 'Partner': 'Apoteka Begić' });
  await expect(page.getByRole('heading', { name: 'Mjesečni obračun dostava' })).toBeVisible();
  await provjeriPokazatelje(page, { 'Partner': 'Apoteka Begić', 'Period': 'novembar 2026.', 'Obračun br.': 'O-2026-11-01', 'Datum izrade': '22.12.2026.' });
  await expect(redovi(page)).toHaveCount(8);
  expect(await celije(page.locator('tfoot tr'))).toEqual([['UKUPNO', 'Broj dostava: 8', '', '60,00 KM']]);
  zapis('stavke', (await celije(redovi(page))).map(r => r.join(' ')).join(', '));
  zapis('zadnji red', (await celije(page.locator('tfoot tr')))[0].filter(Boolean).join(', '));
});

test('TC-11 Dostave po periodu, prošli mjesec', async ({ page }) => {
  await prijava(page, 'emir.hadzic');
  await prikaziIzvjestaj(page, 'Dostave po periodu');
  await expect(page.getByRole('heading', { name: 'Izvještaj o izvršenim dostavama' })).toBeVisible();
  await provjeriPokazatelje(page, {
    'Period': '01.11.2026.–30.11.2026.', 'Partner': 'svi', 'Dron': 'svi',
    'Ukupno': '14', 'Isporučeno': '11', 'U roku': '9 (81,8 %)', 'Odbijeno': '2', 'Otkazano': '1', 'Incidenti': '2', 'Iskorištenost flote': '25 % (3 od 12)',
  });

  const poPartnerima = page.getByRole('table').filter({ hasText: 'UKUPNO' });
  const grupe = await celije(poPartnerima.locator('tbody tr, tfoot tr'));
  expect(grupe.map(r => r.slice(0, 4))).toEqual([['Apoteka Begić', '10', '8', '87,5 %'], ['Restoran Kibla', '4', '3', '66,7 %'], ['UKUPNO', '14', '11', '81,8 %']]);
  for (const r of grupe) zapis('po partnerima', r.join(' / '));
  const poNarudzbama = page.getByRole('table').filter({ hasText: 'Dron / operater' });
  await expect(redovi(poNarudzbama)).toHaveCount(14);
  zapis('redova u tabeli narudžbi', await redovi(poNarudzbama).count());
});

test('TC-12 Dostave po dronu SD-11, prošli mjesec', async ({ page }) => {
  await prijava(page, 'emir.hadzic');
  await prikaziIzvjestaj(page, 'Dostave po dronu', { 'Dron': 'SD-11' });
  await expect(page.getByRole('heading', { name: 'Izvještaj o izvršenim dostavama' })).toBeVisible();
  await provjeriPokazatelje(page, {
    'Dron': 'SD-11', 'Ukupno': '3', 'Isporučeno': '3', 'U roku': '1 (33,3 %)', 'Incidenti': '2', 'Vrijeme u letu': '136 min', 'Udio u letovima': '27,3 % (3 od 11)',
  });
  await expect(pokazateljIzvjestaja(page, 'Odbijeno')).toHaveCount(0);
  await expect(pokazateljIzvjestaja(page, 'Otkazano')).toHaveCount(0);
  await expect(redovi(page)).toHaveCount(3);
  zapis('narudžbe', (await celije(redovi(page))).map(r => `${r[0]} (${r[5]})`).join(', '));
});

test('TC-13 Letovi i incidenti za BHDCA, prošli mjesec', async ({ page }) => {
  await prijava(page, 'emir.hadzic');
  await prikaziIzvjestaj(page, 'Letovi i incidenti za BHDCA');
  await expect(page.getByRole('heading', { name: 'Izvještaj o letovima i incidentima' })).toBeVisible();
  await provjeriPokazatelje(page, { 'Za': 'BHDCA', 'Period': '01.11.2026.–30.11.2026.', 'Izvještaj br.': 'B-20261101-20261130', 'Generisao': 'Emir Hadžić' });

  const letovi = await celije(redovi(page.getByRole('table').filter({ hasText: 'Ruta / odredište' })));
  expect(letovi).toHaveLength(11);
  expect(letovi[0]).toEqual(['L-2104', 'SD-07 / Adnan Delić', '02.11.2026. 09:19–09:43', 'Baza – Grbavička', 'uspješan']);
  zapis('letovi', letovi.map(l => l[0]).join(', '));
  const incidenti = await celije(redovi(page.getByRole('table').filter({ hasText: 'Prijavljen BHDCA' })));
  expect(incidenti.map(i => [i[0], i[1], i[2].split(';')[0], i[4]])).toEqual([['I-01', 'L-2600', 'kvar', 'da'], ['I-02', 'L-2973', 'pritužba', 'ne']]);
  for (const i of incidenti) zapis('incident', i.join(' | '));

  // Imena, telefoni i adrese svih kupaca iz podataka ne smiju se pojaviti nigdje na stranici
  const stranica = await page.locator('main').innerHTML();
  const kupci = await page.evaluate(() => JSON.parse(localStorage.getItem('skydrop')).narudzbe.flatMap(n => [n.ime, n.prezime, n.telefon, n.adresa.replace(', Sarajevo', '')]).filter(Boolean));
  const razliciti = [...new Set(kupci)];
  expect(razliciti).toEqual(expect.arrayContaining(['Haris', 'Alić', '+387 61 555 014', 'Grbavička 14', 'Koševo 11']));
  expect(razliciti.filter(x => stranica.includes(x))).toEqual([]);
  for (const l of letovi) expect(l[3]).toMatch(/^Baza – \D+$/);
  zapis('odredišta', [...new Set(letovi.map(l => l[3]))].join(', '));
  zapis('podaci kupaca na stranici', `0 od ${razliciti.length} provjerenih`);
});
