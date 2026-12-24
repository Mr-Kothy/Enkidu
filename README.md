# Enkidu

Osobní organizér inspirovaný Todoistem. Začínáme úkoly; časem přidáme kalendář, zápisník, návyky a deník.

## První verze

- Statická aplikace pro GitHub Pages, bez backendu a účtů.
- Inbox, Dnes, Nadcházející a projekty.
- Rychlé zadávání klávesou Q, český vstup jako `Připravit osnovu zítra #Práce` a kontrola rozpoznaných údajů před uložením.
- Markdown jako zdrojový formát textového obsahu; datum, projekt a dokončení jako samostatná pole.
- Lokální data v IndexedDB. Osobní data se neukládají do repozitáře ani se automaticky nesynchronizují.
- Verzovaná záloha JSON s importem a čitelný export do Markdownu.

## Architektura

Úložiště, import/export a vykreslování Markdownu patří do společného jádra. Parser rychlého zadávání je oddělený od UI. Úkoly, události, poznámky, návyky a deník mají vlastní moduly a datové modely.

Tento commit zakládá projekt; aplikace zatím není nasazená.
