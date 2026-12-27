# Testni scenariji prototipa SkyDrop

Trinaest automatskih testova provjerava prototip `Prototip/index.html`. Testovi su u fajlu `Testovi/skydrop.spec.js`, a završno stanje svakog je snimljeno u `Testovi/screenshotovi/`.

| Test | Šta provjerava | Rezultat |
|---|---|---|
| TC-01 | Ispravan unos, hitna pošiljka | Prošao |
| TC-02 | Prazni telefon i težina | Prošao |
| TC-03 | Težina 3,1 kg, iznad granice | Prošao |
| TC-04 | Težina 2,5 kg, tačno na granici | Prošao |
| TC-05 | Dvostruki klik na slanje | Prošao |
| TC-06 | Dodjela drona | Prošao |
| TC-07 | Izvještaj po partneru | Prošao |
| TC-08 | Pristup prema ulozi | Prošao |
| TC-09 | Potvrda o izvršenoj dostavi | Prošao |
| TC-10 | Mjesečni obračun po partneru | Prošao |
| TC-11 | Dostave po periodu | Prošao |
| TC-12 | Dostave po dronu | Prošao |
| TC-13 | Letovi i incidenti za BHDCA | Prošao |

## Pokretanje

Stvarni rezultati su iz pokretanja 27.12.2026. u 14:47: Windows 11, Microsoft Edge 159, Playwright 1.66.1. Testovi se ponavljaju ovako (potrebni su Node.js i Microsoft Edge):

```
cd Testovi
npm install
npx playwright test
```

TC-09 do TC-13 dodani su uz potvrdu o dostavi i pet vrsta izvještaja, a TC-01 do TC-08 pri tome nisu mijenjani. Svih trinaest testova prošlo je i pri prvom pokretanju. TC-10 i TC-13 su zatim dopunjeni provjerom novih brojeva dokumenata.

Kod prvih osam testova su pregledom screenshotova i dodatnim probama nađene tri greške koje ti testovi ne hvataju:

- obavijest „Početni podaci su vraćeni.“ ostajala je na sljedećoj stranici i prekrivala polja;
- oznaka „hitna“ uz N-4822 prelazila je u drugi red;
- operater, tehničar i IT podrška nisu vidjeli poruku „Nemate pristup toj stranici.“

Greške su ispravljene u prototipu, a testovi su zatim ponovljeni bez izmjene očekivanih rezultata.

## Zajedničko početno stanje

Prije svakog testa klikne se „Vrati početne podatke“. Tada niko nije prijavljen, a vrijeme u prototipu je uvijek 22.12.2026. 14:05. Sljedeći broj narudžbe je N-4822. Lozinka za sve naloge je `skydrop`.

**Ispravan unos** u scenarijima znači: Haris Alić, +387 61 555 014, adresa isporuke Grbavička 14, Lijekovi, 0,8 kg, 20 × 15 × 10 cm. Adresa preuzimanja (Zmaja od Bosne 8, Sarajevo), datum (22.12.2026.) i vrijeme (Što prije) već su popunjeni.

## TC-01 Ispravan unos, hitna pošiljka

**Početno stanje:** Partner Apoteka Begić ima 5 decembarskih narudžbi. Dispečer ima 7 današnjih, od toga su hitne N-4817 i N-4821.

**Koraci:**
1. Prijaviti se kao `selma.begic` i otvoriti Nova narudžba.
2. Popuniti ispravan unos i označiti „Hitna pošiljka“.
3. Kliknuti „Pošalji narudžbu“.
4. Odjaviti se i prijaviti kao `lejla.softic`.

**Očekivani rezultat:** N-4822 ima status „nova“, a dispečer je vidi iznad svih narudžbi koje nisu hitne.

**Stvarni rezultat:** Prikazana je poruka „Narudžba N-4822 je prihvaćena.“ Partner vidi N-4822 sa statusom „nova“ i oznakom „hitna“. Redoslijed kod dispečera: N-4817 (hitna), N-4821 (hitna), N-4822 (hitna), N-4806, N-4810, N-4812, N-4815, N-4819. **Prošao.**

Screenshot: [TC-01.png](../Testovi/screenshotovi/TC-01.png)

## TC-02 Prazni telefon i težina

**Početno stanje:** Partner vidi 5 narudžbi u početnom filteru, od 01.12.2026. do 22.12.2026.

**Koraci:**
1. Prijaviti se kao `selma.begic` i otvoriti Nova narudžba.
2. Popuniti ispravan unos, ali telefon i težinu ostaviti prazne.
3. Kliknuti „Pošalji narudžbu“.
4. U drugoj kartici preglednika otvoriti Moje narudžbe.

**Očekivani rezultat:** Prikazane su dvije poruke, ostali unos ostaje, a partner i dalje ima 5 narudžbi.

**Stvarni rezultat:** Ispod polja su tačno dvije poruke: „Unesite telefon primaoca.“ i „Unesite težinu pošiljke.“ U obrascu su ostali Haris, Alić, Grbavička 14, Lijekovi, 20, 15 i 10. U listi je 5 narudžbi: N-4821, N-4812, N-4810, N-4774 i N-4752. **Prošao.**

Screenshot: [TC-02.png](../Testovi/screenshotovi/TC-02.png)

## TC-03 Težina 3,1 kg

**Početno stanje:** Najveća dozvoljena težina je 2,5 kg.

**Koraci:**
1. Prijaviti se kao `selma.begic` i otvoriti Nova narudžba.
2. Popuniti ispravan unos s težinom 3,1 kg.
3. Kliknuti „Pošalji narudžbu“.
4. Kliknuti „Ispravi i pošalji ponovo“.

**Očekivani rezultat:** Narudžba je „odbijena“ s tačnim razlogom, a „Ispravi i pošalji ponovo“ prenosi podatke.

**Stvarni rezultat:** Otvorila se stranica Narudžba N-4822 sa statusom „odbijena“ i razlogom „Težina 3,1 kg prelazi dozvoljenih 2,5 kg“. Obrazac se zatim otvorio s istim podacima: Haris, Alić, +387 61 555 014, Zmaja od Bosne 8, Sarajevo, Grbavička 14, Lijekovi, 3,1 kg, 20 × 15 × 10 cm, 22.12.2026., Što prije. **Prošao.**

Screenshot: [TC-03.png](../Testovi/screenshotovi/TC-03.png)

## TC-04 Težina 2,5 kg

**Početno stanje:** Najveća dozvoljena težina je 2,5 kg i sama granica je dozvoljena.

**Koraci:**
1. Prijaviti se kao `selma.begic` i otvoriti Nova narudžba.
2. Popuniti ispravan unos s težinom 2,5 kg.
3. Kliknuti „Pošalji narudžbu“.

**Očekivani rezultat:** Narudžba ima status „nova“.

**Stvarni rezultat:** Prikazana je poruka „Narudžba N-4822 je prihvaćena.“ U listi je N-4822, Lijekovi, 2,5 kg, sa statusom „nova“. **Prošao.**

Screenshot: [TC-04.png](../Testovi/screenshotovi/TC-04.png)

## TC-05 Dvostruki klik na slanje

**Početno stanje:** Narudžbe N-4822 i N-4823 ne postoje.

**Koraci:**
1. Prijaviti se kao `selma.begic` i otvoriti Nova narudžba.
2. Popuniti ispravan unos.
3. Dvaput brzo kliknuti „Pošalji narudžbu“.
4. Sačekati jednu sekundu i pregledati listu i sačuvane podatke.

**Očekivani rezultat:** Postoji samo N-4822, a N-4823 ne postoji.

**Stvarni rezultat:** U sačuvanim podacima je samo jedna nova narudžba, N-4822. Lista prikazuje N-4822, N-4821, N-4812, N-4810, N-4774 i N-4752. **Prošao.**

Screenshot: [TC-05.png](../Testovi/screenshotovi/TC-05.png)

## TC-06 Dodjela drona za N-4821

**Početno stanje:** N-4821 je hitna, ima status „nova“ i ide na Grbavičku 14, 4,2 km od baze. Zauzeti su SD-03, SD-05, SD-09 i SD-12.

**Koraci:**
1. Prijaviti se kao `lejla.softic`. N-4821 je već izabrana.
2. Pregledati prijedlog drona.
3. Kliknuti „Potvrdi dodjelu SD-07“.

**Očekivani rezultat:** Predložen je SD-07, baterija 86 %, potrebno 34 %, dolazak 14:21. Nakon potvrde status je „dodijeljena“, izabrana je N-4815 i za nju je predložen SD-02.

**Stvarni rezultat:** Za N-4821 je predložen SD-07: baterija 86 %, potrebno 34 %, dolazak oko 14:21. Nakon potvrde N-4821 ima status „dodijeljena“ i dron SD-07. Izabrana je N-4815, a za nju je predložen SD-02: baterija 72 %, potrebno 33 %, dolazak oko 14:20. **Prošao.**

Screenshot: [TC-06.png](../Testovi/screenshotovi/TC-06.png)

## TC-07 Izvještaj za Apoteku Begić, prošli mjesec

**Početno stanje:** Za novembar 2026. postoji 10 narudžbi Apoteke Begić i 4 narudžbe Restorana Kibla. Jedna narudžba Apoteke Begić primljena je posljednjeg dana, 30.11.2026.

**Koraci:**
1. Prijaviti se kao `emir.hadzic`.
2. Izabrati „Dostave po partneru“, „Prošli mjesec“ i partnera Apoteka Begić.
3. Kliknuti „Prikaži izvještaj“.

**Očekivani rezultat:** 10 ukupno, 8 isporučeno, 7 u roku (87,5 %), 1 odbijena, 1 otkazana i 10 redova u tabeli.

**Stvarni rezultat:** Izvještaj za period od 01.11.2026. do 30.11.2026. prikazuje: ukupno 10, isporučeno 8, u roku 7 (87,5 %), odbijeno 1, otkazano 1. Tabela ima 10 redova. **Prošao.**

Screenshot: [TC-07.png](../Testovi/screenshotovi/TC-07.png)

## TC-08 Pristup dispečera

**Početno stanje:** Ruta `#/nova-narudzba` pripada ulozi partnera.

**Koraci:**
1. Prijaviti se kao `lejla.softic` i pregledati meni.
2. Otvoriti Problematične dostave.
3. U adresu preglednika upisati `#/nova-narudzba`.

**Očekivani rezultat:** Meni ima samo Narudžbe i Problematične dostave. Ruta `#/nova-narudzba` vraća dispečera na Narudžbe uz poruku.

**Stvarni rezultat:** Meni ima dvije stavke: Narudžbe i Problematične dostave. Nakon upisa rute otvorila se stranica Narudžbe (`#/narudzbe`) s porukom „Nemate pristup toj stranici.“ **Prošao.**

Screenshot: [TC-08.png](../Testovi/screenshotovi/TC-08.png)

## TC-09 Potvrda o dostavi za N-4774

**Početno stanje:** N-4774 je isporučena 21.12.2026. u 17:41, a N-4821 ima status „nova“. Obje pripadaju Apoteci Begić.

**Koraci:**
1. Prijaviti se kao `selma.begic`.
2. U adresu preglednika upisati `#/potvrda/N-4821`.
3. U Mojim narudžbama kod N-4774 kliknuti „Potvrda“.

**Očekivani rezultat:** `#/potvrda/N-4821` vraća na Moje narudžbe uz poruku. Potvrda za N-4774 sadrži P-4774, Haris Alić, Grbavička 14, 21.12.2026. 17:41, dron i operatera.

**Stvarni rezultat:** Za N-4821 se otvorila stranica Moje narudžbe s porukom „Nemate pristup toj stranici.“ Potvrda za N-4774 prikazuje: P-4774 / N-4774, Apoteka Begić / Haris Alić, Grbavička 14, Sarajevo, 21.12.2026. 17:41, SD-07 / Adnan Delić, „Kupac: da | Operater: da“ i napomenu „—“. **Prošao.**

Screenshot: [TC-09.png](../Testovi/screenshotovi/TC-09.png)

## TC-10 Mjesečni obračun za Apoteku Begić

**Početno stanje:** U novembru 2026. Apoteka Begić ima 8 isporučenih narudžbi, a Restoran Kibla 3. U oktobru Apoteka Begić nema nijednu. Cijena dostave je 7,50 KM.

**Koraci:**
1. Prijaviti se kao `emir.hadzic` i izabrati „Mjesečni obračun po partneru“.
2. Izabrati oktobar 2026. i Apoteku Begić, pa kliknuti „Prikaži izvještaj“.
3. Izabrati novembar 2026. i Restoran Kibla, pa kliknuti „Prikaži izvještaj“.
4. Vratiti se na izbor i isto ponoviti za Apoteku Begić.

**Očekivani rezultat:** Za oktobar nema podataka. Obračun za novembar za Restoran Kibla ima broj O-2026-11-04, 3 dostave i 22,50 KM. Za Apoteku Begić ima broj O-2026-11-01, 8 dostava i 60,00 KM.

**Stvarni rezultat:** Za oktobar je prikazano „Za izabrani period nema podataka.“ i izvještaj se nije otvorio. Obračun za Restoran Kibla ima broj O-2026-11-04, a zadnji red je: UKUPNO, Broj dostava: 3, 22,50 KM. Obračun za Apoteku Begić ima broj O-2026-11-01 i 8 stavki po 7,50 KM: N-2104, N-2215, N-2326, N-2537, N-2860, N-2973, N-3353 i N-3625. Zadnji red je: UKUPNO, Broj dostava: 8, 60,00 KM. **Prošao.**

Screenshot: [TC-10.png](../Testovi/screenshotovi/TC-10.png)

## TC-11 Dostave po periodu, prošli mjesec

**Početno stanje:** U novembru 2026. postoji 10 narudžbi Apoteke Begić i 4 narudžbe Restorana Kibla, te dva incidenta. Flota ima 12 dronova.

**Koraci:**
1. Prijaviti se kao `emir.hadzic` i izabrati „Dostave po periodu“.
2. Ostaviti „Prošli mjesec“ i kliknuti „Prikaži izvještaj“.

**Očekivani rezultat:** 14 ukupno, 11 isporučeno, 9 u roku (81,8 %), 2 odbijene, 1 otkazana, 2 incidenta, iskorištenost flote 25 % (3 od 12). Po partnerima: Begić 10 / 8 / 87,5 %, Kibla 4 / 3 / 66,7 %.

**Stvarni rezultat:** Izvještaj prikazuje: ukupno 14, isporučeno 11, u roku 9 (81,8 %), odbijeno 2, otkazano 1, incidenti 2, iskorištenost flote 25 % (3 od 12). Tabela narudžbi ima 14 redova. Po partnerima:

| Partner | Narudžbi | Uspješnih | U roku % | Incidenti |
|---|---|---|---|---|
| Apoteka Begić | 10 | 8 | 87,5 % | 1 |
| Restoran Kibla | 4 | 3 | 66,7 % | 1 |
| UKUPNO | 14 | 11 | 81,8 % | 2 |

**Prošao.**

Screenshot: [TC-11.png](../Testovi/screenshotovi/TC-11.png)

## TC-12 Dostave po dronu SD-11, prošli mjesec

**Početno stanje:** SD-11 je u novembru 2026. isporučio N-2326, N-2600 i N-2973. U istom periodu cijela flota ima 11 letova.

**Koraci:**
1. Prijaviti se kao `emir.hadzic` i izabrati „Dostave po dronu“.
2. Ostaviti „Prošli mjesec“, izabrati SD-11 i kliknuti „Prikaži izvještaj“.

**Očekivani rezultat:** 3 leta, 1 u roku (33,3 %), 2 incidenta, 136 min u letu, udio 27,3 % (3 od 11).

**Stvarni rezultat:** Izvještaj prikazuje: ukupno 3, isporučeno 3, u roku 1 (33,3 %), vrijeme u letu 136 min, udio u letovima 27,3 % (3 od 11), incidenti 2. Tabela ima 3 reda: N-2326, N-2600 i N-2973, sve SD-11, Maja Kolar. **Prošao.**

Screenshot: [TC-12.png](../Testovi/screenshotovi/TC-12.png)

## TC-13 Letovi i incidenti za BHDCA, prošli mjesec

**Početno stanje:** U novembru 2026. je 11 isporučenih narudžbi, dakle 11 letova, i dva incidenta: I-01 i I-02.

**Koraci:**
1. Prijaviti se kao `emir.hadzic` i izabrati „Letovi i incidenti za BHDCA“.
2. Ostaviti „Prošli mjesec“ i kliknuti „Prikaži izvještaj“.
3. Na stranici potražiti imena, telefone i adrese svih kupaca iz podataka.

**Očekivani rezultat:** Izvještaj ima broj B-20261101-20261130, 11 letova i 2 incidenta (kvar i pritužba). Nigdje nema imena, telefona ni kućnog broja kupca.

**Stvarni rezultat:** Izvještaj B-20261101-20261130 ima 11 letova: L-2104, L-2150, L-2215, L-2326, L-2537, L-2600, L-2860, L-2973, L-3200, L-3353 i L-3625. Incidenti su I-01 (kvar, let L-2600, prijavljen: da) i I-02 (pritužba, let L-2973, prijavljen: ne). Od 21 provjerenog podatka o kupcima nijedan se ne pojavljuje na stranici, a odredišta su bez broja, npr. „Baza – Grbavička“. **Prošao.**

Screenshot: [TC-13.png](../Testovi/screenshotovi/TC-13.png)
