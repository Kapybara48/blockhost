Soukromá taxislužba ProfiTaxi byla založena v roce 2008 a provozuje pobočky v několika městech; u pobočky evidujeme označení, adresu a telefon. Na pobočce pracují zaměstnanci, u nichž vedeme osobní číslo, jméno, datum nástupu a mzdové zařazení; podle pozice jde o manažera, administrativního pracovníka, nebo řidiče, u kterého navíc evidujeme číslo řidičského průkazu a platnost profesního průkazu. Manažer odpovídá za každodenní provoz pobočky, dispečer přijímá objednávky a řidič realizuje jízdy. Zaměstnanci jsou zařazováni na směny s datem, časem od a časem do.

Vozidla poskytují taxislužbě majitelé, kteří sami mohou být současně řidiči. U vozidla vedeme SPZ, VIN, rok výroby, stav tachometru a typ vozidla. Řidiči jsou k vozidlům přiřazováni vždy na období od–do, takže jedno vozidlo řídí postupně více řidičů a jeden řidič může řídit více vozidel; historie přiřazení musí zůstat dohledatelná.

Zákazníkem je privátní osoba, nebo firma. S firmou se předem uzavírá kontrakt s číslem, platností od–do, sjednaným počtem jízd a fixní cenou za kilometr; privátním zákazníkům se účtuje podle tarifu, u něhož evidujeme cenu za kilometr, cenu za minutu čekání a platnost od–do, protože ceníky se v čase mění a k jízdě musí být dohledatelná cena platná v den jejího uskutečnění.

Dispečer zaznamená objednávku: čas přistavení, místo přistavení, cílovou adresu, počet osob, telefon a případně kontrakt. Objednávka postupně prochází stavy (přijatá, potvrzená, realizovaná, zrušená), které evidujeme s časem změny – stav tedy není jediným atributem objednávky. Uskutečnila-li se jízda, řidič zapíše čas výjezdu, čas ukončení, ujeté kilometry, dobu čekání a cenu; pokud se jízda neuskutečnila, zaznamená se důvod nerealizace (zrušení klientem, nedostavení se, porucha vozidla).

Z dat má být možné získat například: počet vozidel podle pobočky a typu, jízdy a ujeté kilometry řidiče ve vybraných dnech, zákazníky s alespoň n objednávkami, příjem z jednotlivých vozidel, plnění sjednaného počtu jízd v kontraktech a procento nerealizovaných objednávek.

Souhrn entit a atributů:

POBOCKA: označení, adresa (ulice, číslo, město, PSČ – řešeno adresními číselníky), telefon, datum otevření.
ZAMESTNANEC (supertyp): osobní číslo, jméno, příjmení, datum narození, datum nástupu, mzdové zařazení, vazba na pobočku a pozici.
RIDIC (subtyp): číslo řidičského průkazu, platnost profesního průkazu.
MANAZER (subtyp): rozsah odpovědnosti, datum jmenování.
POZICE (číselník): název, popis, tarifní třída.
SMENA: datum, čas od, čas do, typ směny.
MAJITEL: jméno nebo obchodní firma, IČO, bankovní spojení, telefon.
VOZIDLO: SPZ, VIN, rok výroby, stav tachometru, vazba na majitele, typ vozidla a pobočku.
TYP_VOZIDLA (číselník): označení, kapacita osob, třída.
ZAKAZNIK: jméno nebo obchodní firma, telefon, e-mail, typ zákazníka (privátní/firemní).
KONTRAKT: číslo, platnost od, platnost do, sjednaný počet jízd, fixní cena za kilometr.
TARIF: označení, cena za kilometr, cena za minutu čekání, platnost od, platnost do.
OBJEDNAVKA: čas přijetí, čas přistavení, místo přistavení, cílová adresa, počet osob, telefon, vazba na zákazníka, dispečera a případně kontrakt.
STAV_OBJEDNAVKY (číselník): název stavu (přijatá, potvrzená, realizovaná, zrušená), pořadí.
OBJEDNAVKA_STAV (historie): vazba na objednávku a stav, čas změny, kdo změnu provedl.
JIZDA: čas výjezdu, čas ukončení, ujeté kilometry, doba čekání, cena, vazba na objednávku, řidiče, vozidlo a tarif.
DUVOD_NEREALIZACE (číselník): označení (zrušení klientem, nedostavení se, porucha vozidla), popis.

Souhrn vztahů: Každý zaměstnanec pracuje na jedné pobočce a zastává jednu pozici; zaměstnanci jsou zařazováni na směny (M:N). Řidiči jsou k vozidlům přiřazováni na období datumOd–datumDo (M:N s atributy), takže jedno vozidlo řídí postupně více řidičů a jeden řidič více vozidel. Vozidlo patří jednomu majiteli a má jeden typ. Dispečer zapisuje objednávky zákazníků; objednávka prochází stavy, které se evidují s časem změny (historie). Z objednávky může, ale nemusí vzniknout jízda (1:1 volitelná); realizovaná jízda se účtuje podle tarifu platného v den jízdy nebo podle kontraktu firemního zákazníka, nerealizovaná má důvod nerealizace.
