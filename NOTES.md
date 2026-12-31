# Enkidu – pevná rozhodnutí a preference uživatele

Tohle jsou věci, které uživatel řekl nebo potvrdil. Neměň je v dalších iteracích, pokud o to uživatel sám výslovně nepožádá. Před větší změnou UI nejdřív přečti tento soubor.

## Hlavní princip ovládání (nejvyšší priorita)
- Vše se přidává dvěma způsoby: **tažením plovoucího +** na cíl, nebo **kliknutím na plovoucí +**. Nové funkce nesmí zavádět další samostatná tlačítka „přidat“, pokud to jde řešit přes plovoucí +.
- **Přetáhnout se dá všechno na všechno** a cíl na to musí smysluplně reagovat: úkol na úkol (podúkol), úkol na den/projekt/sekci/štítek/kategorii, poznámka/deník/návyk na projekt nebo štítek, plovoucí + na kterýkoli den, projekt, štítek, kategorii, úkol (podúkol), sekci, hodinu v týdnu/dni. Při přidávání nové funkce vždy zvaž, co se na ni dá přetáhnout a co ona umí přijmout, a doplň zvýraznění cíle (`data-drop-over` / `data-fab-over`) a popisek u tažení.
- Cíle musí reagovat na sebe navzájem (zvýraznění při najetí, popisek co se stane, okamžitý výsledek).
- Při tažení se nesmí dělat těžká práce (pozorovatelé ignorují `.fab-hint`, `.fab.dragging`).

## Spolupráce
- Česky, věcně a neúplně formálně.
- Automatický push na `main` je povolený bez dalšího potvrzování. Mazání souborů přes nástroj ale vyžaduje potvrzení.
- Apple Kalendář a notifikace (varianta A: při otevřené aplikaci, později B: Web Push) se řeší až později.
- Dokončit: sjednocení řádků úkolů v `dashboard.js` se `task-row.js`; časovače v `todo-ui.js` a `dash-ui.js` nahradit pozorováním změn.

## Vzhled
- Výchozí barevné téma je **Todoist** (uživatel to nastavil jako default). Nastavení má možnosti Todoist / Původní / Catppuccin; téma se aplikuje už v `index.html`, aby nebylo vidět probliknutí.

## Todoist
- Sync je obousměrný (úkoly, podúkoly i přesuny mezi sekcemi). Při mazání sekcí v Todoistu nejdřív přesunout jejich úkoly.
- Téma Todoist s přibližnými barvami.

## Kalendář
- Týden = původní mřížka (dny jako sloupce, hodiny svisle). Nikdy časová osa s vodorovnými hodinami.
- Týden se scrolluje vodorovně, souvisle po týdnech. Najednou je vidět tolik dnů, kolik je nastaveno v kalendáři (5 nebo 7) – šířka sloupce se počítá ze šířky okna. Vertikální scroll nesmí vzniknout: výška horního řádku (celodenní události + úkoly) je proměnná podle viditelných dnů a hodiny se dopočítávají tak, aby se vše vešlo.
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
- Při přepnutí kategorie se pamatuje poslední zobrazení (projekt/štítek/Dnes) a pozice scrollu; ToDo vede zpět do toho zobrazení, ne do Inboxu.
- **Kanban (Tabule)**: přepíná se v menu Zobrazení (ikona v horní liště) → Rozložení; platí pro projekty, Inbox a **Další týden**, pamatuje se pro každý pohled zvlášť. Projekt/Inbox: sloupce = sekce, karty = úkoly. Další týdnen: sloupce = dny (po–ne), karty = úkoly + události z kalendáře (události se nepřetáhnou, klik otevře popup). Tažení karty: mezi sloupci/pořadí (v týdnu mění den), na střed jiné karty = podúkol, na položky v bočním panelu (projekt, štítek, Inbox, Dnes). Plovoucí + lze pustit na sloupec (nový úkol v sekci / na den) i na kartu (podúkol). Sloupce nemají vlastní tlačítka přidat (princip ovládání).

## Plovoucí +
- Tažení na den/projekt/štítek/kategorii vytvoří položku tam; ve týdnu/dnu popisek ukazuje i čas, na který míříš.
- Esc nebo pravé tlačítko myši při tažení ho zruší a vrátí na místo (ne pro dotyk).
- V kategorii Pomo kliknutí na + spustí/pozastaví časovač.

## Pomo
- Kategorie Pomo: pomodoro časovač (Focus/Pauza/Dlouhá pauza, čtyři tečky cyklu) a podkreslí zvuky generované v prohlížeči (šedý, bílý, hnědý šum, déšť, vítr, vlny, oheň) s mícháním a hlasitostí. Styl inspirovaný aplikací Flow pro iOS: jednoduchý, velký kruh.

## Mobil
- Ikony kategorií jsou schované ve vyjíždějícím panelu pod datem v horní liště; tlačítko bočního panelu je vlevo v horní liště.
- Gesto zpět přetažením se na mobilu nepoužívá (historie se nezapisuje); boční lišta se otevírá tažením.

## Animace
- Vše, co jde, má lehkou animaci (fade, najezd ikon, plovoucí +, zavírání popupů), ale nikdy ne při běžném překreslení dat (blikání). Hover efekty jen pro `hover:hover`.
