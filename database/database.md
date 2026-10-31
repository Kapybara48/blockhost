# BlockHost – správa Minecraft serverů

Webová hostingová služba **BlockHost** provozuje platformu pro pronájem Minecraft serverů. Systém používají **uživatelé**, kteří jsou buď administrátory, nebo **zákazníky**. U uživatele evidujeme *e-mail*, *jméno*, *příjmení* a *datum registrace*. Zákazník může vlastnit více **serverů**, u nichž evidujeme *název*, *datum vytvoření* a *adresu připojení*. Každý server má jeden **typ serveru** a jeho provozní **stav** (vytvořený, spuštěný, zastavený, chybový). Změny stavů se zaznamenávají do historie s *časem změny* a uživatelem, který změnu provedl.

Zákazníci vybírají pro své servery **výkonové profily**, například Eco, Standard a Turbo. U profilu evidujeme *název*, *přidělenou RAM v MB*, *počet CPU jader* a *popis*. Ceny jsou vedeny v **ceníku profilů**, který obsahuje *cenu za hodinu*, *platnost od* a *platnost do*, aby bylo možné dohledat cenu platnou v minulosti. Jeden server může postupně využívat více profilů a stejný profil může být nasazen na více serverech. Každé **nasazení profilu** proto eviduje *čas začátku*, *čas konce* a *důvod změny*. Uživatelé mohou vytvářet **plány přepnutí**, které určují *plánovaný čas* a cílový profil. Pro herní akce lze založit **událost** s *názvem*, *časem začátku* a *časem konce* a přiřadit jí server a požadovaný profil.

Systém umožňuje vytvářet **zálohy** serverů, u nichž se eviduje *čas vytvoření*, *velikost v bajtech* a *umístění souboru*. Každá záloha má **typ zálohy** a **stav zálohy**. U serverů se pravidelně ukládají **provozní měření** obsahující *čas měření*, *využití CPU v procentech*, *využití RAM v MB*, *počet online hráčů* a *TPS*. Servery lze rozšiřovat o **modifikace**, například pluginy; při jejich přiřazení evidujeme *datum instalace* a *datum odebrání*.

**Z dat má být možné získat například:** náklady zákazníků za období, historii profilů serverů, průměrné vytížení CPU a RAM, počet neúspěšných záloh a servery používající konkrétní modifikace. Databáze musí kontrolovat kladné ceny a kapacity, správné časové intervaly a zákaz překrývajících se nasazení profilů na stejném serveru.

**Souhrn entit a atributů:**

**UZIVATEL (supertyp):** *ID uživatele*, *e-mail*, *jméno*, *příjmení*, *datum registrace*.

**ADMINISTRATOR (subtyp):** *ID uživatele*, *datum přidělení role*.

**ZAKAZNIK (subtyp):** *ID uživatele*, *fakturační adresa*.

**SERVER:** *ID serveru*, *název*, *datum vytvoření*, *adresa připojení*, vazba na zákazníka a typ serveru.

**TYP_SERVERU (číselník):** *název*, *popis*, *podporovaná verze Minecraftu*.

**STAV_SERVERU (číselník):** *název stavu*, *popis*, *pořadí*.

**HISTORIE_STAVU_SERVERU:** vazba na server a stav, *čas změny*, vazba na uživatele, který změnu provedl.

**PROFIL_VYKONU:** *ID profilu*, *název*, *přidělená RAM v MB*, *počet CPU jader*, *popis*.

**CENIK_PROFILU:** *ID ceníku*, vazba na profil, *cena za hodinu*, *platnost od*, *platnost do*.

**NASAZENI_PROFILU:** vazba na server a výkonový profil, *čas začátku*, *čas konce*, *důvod změny*.

**PLAN_PREPNUTI:** *ID plánu*, vazba na server, cílový profil a uživatele, *plánovaný čas*, *stav plánu*.

**UDÁLOST:** *ID události*, *název*, *čas začátku*, *čas konce*, vazba na server a požadovaný výkonový profil.

**ZALOHA:** *ID zálohy*, vazba na server, typ a stav zálohy, *čas vytvoření*, *velikost v bajtech*, *umístění souboru*.

**TYP_ZALOHY (číselník):** *název*, *popis*.

**STAV_ZALOHY (číselník):** *název*, *popis*.

**MERENI_PROVOZU:** *ID měření*, vazba na server, *čas měření*, *využití CPU v procentech*, *využití RAM v MB*, *počet online hráčů*, *TPS*.

**MODIFIKACE:** *ID modifikace*, *název*, *verze*, *popis*, *typ modifikace*.

**SERVER_MODIFIKACE:** vazba na server a modifikaci, *datum instalace*, *datum odebrání*.

**Souhrn vztahů:**

Každý uživatel je buď administrátorem, nebo zákazníkem; oba typy jsou subtypy supertypu UZIVATEL. Zákazník může vlastnit více serverů, ale každý server patří právě jednomu zákazníkovi. Každý server má jeden typ a jeho stavové změny se zaznamenávají do historie včetně času a uživatele, který změnu provedl. Jeden server může v různých obdobích využívat více výkonových profilů a jeden profil může být nasazen na více serverech; vazbu realizuje entita NASAZENI_PROFILU s časovými atributy. Každý profil může mít více historických záznamů ceníku, jejichž období platnosti se nesmějí překrývat. Server může mít více plánů přepnutí a herních událostí; každý plán určuje cílový profil a čas provedení. Každá herní událost se vztahuje ke konkrétnímu serveru a požadovanému profilu. Server může mít více záloh a provozních měření. Servery a modifikace jsou ve vztahu M:N, který je realizován entitou SERVER_MODIFIKACE s datem instalace a případného odebrání. Databáze musí kontrolovat kladné ceny a kapacity, nezáporné hodnoty měření, správnou návaznost časových intervalů, jedinečnost e-mailů a zákaz překrývajících se nasazení profilů na stejném serveru.
