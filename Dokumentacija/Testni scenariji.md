# Testni scenariji prototipa SkyDrop

Osam automatskih testova provjerava prototip `Prototip/index.html`. Testovi su u fajlu `Testovi/skydrop.spec.js`, a završno stanje svakog je snimljeno u `Testovi/screenshotovi/`.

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

## Pokretanje

Stvarni rezultati su iz pokretanja 26.12.2026. u 23:46: Windows 11, Microsoft Edge 159, Playwright 1.66.1. Testovi se ponavljaju ovako (potrebni su Node.js i Microsoft Edge):

```
cd Testovi
npm install
npx playwright test
```

Svih osam testova prošlo je i pri prvom pokretanju. Pregledom screenshotova i dodatnim probama nađene su tri greške koje ti testovi ne hvataju:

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
