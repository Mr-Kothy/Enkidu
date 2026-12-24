# Enkidu

Osobní organizér inspirovaný Todoistem: úkoly, projekty, kalendář a týdenní plánování. Statická aplikace pro GitHub Pages, data a nastavení se synchronizují přes Supabase.

## Co umí

- Inbox, Dnes, Další týden a projekty; rychlé zadávání klávesou Q (např. `Připravit osnovu zítra #Práce`).
- Měsíční a týdenní kalendář. V týdnu jde úkoly přetahovat na čas, měnit jim délku tažením okraje a vytvářet je tlačítkem + přetaženým na den či čas.
- Odběr ICS kalendářů (např. iCloud) přes funkci `ics-proxy` v Supabase. Události se jen zobrazují, nic se do kalendáře nezapisuje. U události s místem je odkaz na Google Mapy.
- Nastavení týdenního pohledu (dny v týdnu, začátek a konec dne, viditelné hodiny, výchozí délka) a zobrazení hotových úkolů je v Nastavení › Kalendáře.
- Import z Todoistu, záloha do JSON a export do Markdownu.

## Struktura

- `index.html` načítá moduly ze `src/`; čísla verzí v `?v=` je potřeba zvednout při každé změně souborů (obejití cache).
- `supabase/` obsahuje SQL schémata a edge funkci `ics-proxy`.
- Čas a délka úkolu v týdnu a nastavení pohledu se ukládají do tabulky `enkidu_prefs` (klíče `tasktimes`, `calview`).
