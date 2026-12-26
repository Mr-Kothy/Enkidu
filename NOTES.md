# Enkidu – pevná rozhodnutí a preference uživatele

Tohle jsou věci, které uživatel řekl nebo potvrdil. Nemeň je v dalších iteracích, pokud o to uživatel sám výslovně nepožádá. Před větší změnou UI nejdřív přečti tento soubor.

## Spolupráce
- Česky, věcně a neúplně formálně.
- Automatický push na `main` je povolený bez dalšího potvrzování. Mazání souborů přes nástroj ale vyžaduje potvrzení.
- Apple Kalendář a notifikace (varianta A: při otevřené aplikaci, později B: Web Push) se řeší až později.
- Dokončit: sjednocení řádků úkolů v `dashboard.js` se `task-row.js`; časovače v `todo-ui.js` a `dash-ui.js` nahradit pozorováním změn.

## Todoist
- Sync je obousměrný (úkoly, podúkoly i přesuny mezi sekcemi). Při mazání sekcí v Todoistu nejdřív přesunout jejich úkoly.
- Téma Todoist s přibližnými barvami.

## Kalendář
- Týden = původní mřížka (dny jako sloupce, hodiny svisle). Nikdy časová osa s vodorovnými hodinami.
- Týden se scrolluje vodorovně, souvisle po týdnech. Vertikální scroll nesmí vzniknout: výška horního řádku (celodenní události + úkoly) je proměnná podle viditelných dnů a hodiny se dopčítávají tak, aby se vše vešlo.
- Zobrazení: Den, Týden, Měsíc, Čtvrtletí, Rok. Čtvrtletí a Rok jsou původní (dříve vypnutá) tlačítka, nikdy je nepřidávat podruhé.
- Resizer pravého panelu se zobrazí jen když je panel viditelný.
- Minikalendář má tečky událostí/úkolů.

## Dashboard
- Hlavička: datum + teplota ve stejném stylu, velká ikona počasí (aktuální stav, ne předpověď). Bez tlačítek Dnes / vpřed / zpět.
- Dashboard projektu: úkoly a události na 30 dní, opakující se jednou, časy událostí ztlumené.
- Žádné blikání času událostí ani počasí: identická překreslení se musí vracet (`dash-stable.js`).
- Šipky pro sbalení a úchyt pro tažení úkolů se v dashboardu nezobrazují.

## ToDo
- Výrazné šipky sbalení (jako Todoist) a šestičkový úchyt pro tažení; viditelné jen mimo dashboard.
- Tagy vždy na jednom řádku; co se nevejde, je v pilulce „…“ vypadající jako tag.
- Popis projektu: bez placeholderu; klik do prázdného místa otevře psaní.
- Ikona Dnes: číslo data malé (6,5 px; velikosti v rem se přes `design.js` zvětšují).
- Při přepnutí kategorie se pamatuje poslední zobrazení (projekt/štítek/Dnes) a pozice scrollu; ToDo vede zpět do tého zobrazení, ne do Inboxu.

## Plovoucí +
- Tažení na den/projekt/štítek/kategorii vytvoří položku tam; ve týdnu/dnu popisek ukazuje i čas, na který míříš.
- Esc nebo pravé tlačítko myši při tažení ho zruší a vrátí na místo (ne pro dotyk).
- Při tažení se nesmí dělat těžká práce (pozorovatele ignorují `.fab-hint`, `.fab.dragging`).

## Mobil
- Ikony kategorií jsou schované ve vyjížděcím panelu pod datem v horní liště; tlačítko bočního panelu je vlevo v horní liště.
- Gesto zpět přetažením se na mobilu nepoužívá (historie se nezapisuje); boční lišta se otevírá tažením.

## Animace
- Vše, co jde, má lehkou animaci (fade, najezd ikon, plovoucí +, zavírání popupů), ale nikdy ne při běžném překreslení dat (blikání). Hover efekty jen pro `hover:hover`.
