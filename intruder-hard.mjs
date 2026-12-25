// Each row contains three matches, the odd option, its explanation and three bonus distractors.
const intruderHardRows = {
  'Pokémon': [
    ['Bulbasaur', 'Ivysaur', 'Venusaur', 'Chikorita', 'Chikorita é só do tipo Planta.', 'Têm os tipos Planta e Veneno', 'Têm os tipos Planta e Psíquico', 'Têm os tipos Planta e Terra', 'Têm apenas o tipo Planta'],
    ['Charmander', 'Charmeleon', 'Cyndaquil', 'Charizard', 'Charizard tem os tipos Fogo e Voador.', 'Têm apenas o tipo Fogo', 'Têm os tipos Fogo e Voador', 'Têm os tipos Fogo e Lutador', 'Têm os tipos Fogo e Dragão'],
    ['Vaporeon', 'Jolteon', 'Flareon', 'Espeon', 'Espeon evolui com amizade alta durante o dia, sem pedra.', 'Evoluem de Eevee com uma pedra elemental em Pokémon Gold e Silver', 'Evoluem de Eevee com amizade alta durante o dia', 'Evoluem de Eevee com amizade alta à noite', 'Evoluem de Eevee ao atingir o nível 30'],
    ['Squirtle', 'Wartortle', 'Blastoise', 'Totodile', 'Totodile estreou em Johto. Os outros três estrearam em Kanto.', 'São Pokémon de Água que estrearam em Kanto', 'São Pokémon de Água que estrearam em Johto', 'São Pokémon de Água que estrearam em Hoenn', 'São Pokémon de Água que estrearam em Sinnoh'],
    ['Mewtwo', 'Abra', 'Kadabra', 'Starmie', 'Starmie também tem o tipo Água.', 'Têm apenas o tipo Psíquico', 'Têm os tipos Água e Psíquico', 'Têm os tipos Psíquico e Fantasma', 'Têm os tipos Psíquico e Voador'],
    ['Geodude de Kanto', 'Graveler de Kanto', 'Golem de Kanto', 'Onix', 'Onix também é Pedra e Terra, mas não pertence à família de Geodude.', 'São da família evolutiva de Geodude', 'São da família evolutiva de Onix', 'São da família evolutiva de Rhyhorn', 'São da família evolutiva de Larvitar'],
    ['Pidgey', 'Pidgeotto', 'Pidgeot', 'Spearow', 'Spearow pertence à linhagem de Fearow.', 'São da família evolutiva de Pidgey', 'São da família evolutiva de Spearow', 'São da família evolutiva de Hoothoot', 'São da família evolutiva de Taillow'],
    ['Raikou', 'Entei', 'Suicune', 'Lugia', 'Lugia é um lendário de Johto ligado às Ilhas Redemoinho e não faz parte do trio.', 'Formam o trio das feras lendárias de Johto', 'Formam o trio das aves lendárias de Kanto', 'Formam o trio dos guardiões dos lagos de Sinnoh', 'Formam o trio de lendários Groudon, Kyogre e Rayquaza'],
  ],
  'Geografia': [
    ['Portugal', 'Espanha', 'França', 'Itália', 'A Itália tem litoral mediterrâneo, mas não tem litoral voltado para o Atlântico.', 'São países europeus com litoral no Atlântico', 'São países europeus com litoral no Báltico', 'São países europeus com litoral no Mar Negro', 'São países europeus com litoral no Adriático'],
    ['Finlândia', 'Estônia', 'Letônia', 'Noruega', 'A Noruega tem litoral marítimo, mas não banha o Báltico.', 'Têm litoral no Mar Báltico', 'Têm litoral no Mar Negro', 'Têm litoral no Mar do Norte', 'Têm litoral no Mar Adriático'],
    ['Peru', 'Equador', 'Chile', 'Uruguai', 'O Uruguai tem litoral no Atlântico, do outro lado do continente.', 'Têm litoral sul-americano no Pacífico', 'Têm litoral sul-americano no Atlântico', 'Têm litoral sul-americano no Caribe', 'Têm litoral tanto no Atlântico quanto no Pacífico'],
    ['Alemanha', 'Itália', 'Espanha', 'Suíça', 'A Suíça usa o franco suíço e fica fora da zona do euro.', 'Usam o euro como moeda oficial', 'Usam o franco como moeda oficial', 'Usam a coroa como moeda oficial', 'Usam a libra como moeda oficial'],
    ['Áustria', 'Suíça', 'Hungria', 'Croácia', 'A Croácia tem litoral no Adriático.', 'São países europeus sem litoral', 'São países europeus banhados pelo Adriático', 'São países europeus banhados pelo Báltico', 'São países europeus banhados pelo Mar Negro'],
    ['Brasília', 'Washington', 'Camberra', 'Toronto', 'Toronto é a capital de Ontário. A capital do Canadá é Ottawa.', 'São capitais nacionais', 'São antigas capitais nacionais', 'São capitais estaduais ou provinciais', 'São as cidades mais populosas de seus países'],
    ['Chile', 'Paraguai', 'Uruguai', 'Peru', 'O Peru faz fronteira com a Bolívia e o Brasil, mas não chega à Argentina.', 'Fazem fronteira terrestre com a Argentina', 'Fazem fronteira terrestre com o Equador', 'Fazem fronteira terrestre com a Colômbia', 'Fazem fronteira terrestre com o Uruguai'],
    ['Roma', 'Madri', 'Atenas', 'Bruxelas', 'Bruxelas é a capital da Bélgica, país da Europa Ocidental.', 'São capitais de países do sul da Europa', 'São capitais de países do norte da Europa', 'São capitais de países do leste da Europa', 'São capitais de países da Europa Ocidental'],
  ],
  'Futebol internacional': [
    ['Brasil', 'Alemanha', 'Itália', 'Argentina', 'A Argentina tem três títulos mundiais masculinos até 2022.', 'Venceram pelo menos quatro Copas do Mundo masculinas até 2022', 'Venceram exatamente três Copas do Mundo masculinas até 2022', 'Venceram exatamente duas Copas do Mundo masculinas até 2022', 'Venceram exatamente uma Copa do Mundo masculina até 2022'],
    ['Inglaterra', 'Espanha', 'França', 'Países Baixos', 'Os Países Baixos disputaram finais, mas não conquistaram o título até 2022.', 'São seleções europeias campeãs do mundo no masculino até 2022', 'São seleções europeias vice-campeãs que nunca ganharam o Mundial masculino até 2022', 'São seleções sul-americanas campeãs do mundo no masculino até 2022', 'São seleções europeias que nunca chegaram à final do Mundial masculino até 2022'],
    ['Uruguai', 'Inglaterra', 'Argentina', 'Brasil', 'O primeiro título do Brasil veio na Suécia, em 1958.', 'Ganharam a primeira Copa do Mundo masculina em casa', 'Ganharam a primeira Copa do Mundo masculina na Suécia', 'Ganharam a primeira Copa do Mundo masculina na Itália', 'Ganharam a primeira Copa do Mundo masculina na África do Sul'],
    ['Coreia do Sul', 'Japão', 'Catar', 'Arábia Saudita', 'Até 2022, a Arábia Saudita participou do torneio, mas não foi sede.', 'Foram sede ou subsede de uma Copa do Mundo masculina até 2022', 'Sediaram a Copa do Mundo masculina exclusivamente em conjunto na edição de 2002', 'Sediaram sozinhos a Copa do Mundo masculina de 2022', 'Participaram da Copa do Mundo masculina sem sediá-la até 2022'],
  ],
  'Ciência e natureza': [
    ['Ouro', 'Prata', 'Ferro', 'Mercúrio', 'O mercúrio é líquido a 25 °C sob pressão atmosférica normal.', 'São elementos metálicos sólidos a 25 °C', 'São elementos metálicos líquidos a 25 °C', 'São elementos metálicos gasosos a 25 °C', 'São elementos metálicos que fundem abaixo de 25 °C'],
    ['Hélio', 'Neônio', 'Argônio', 'Nitrogênio', 'O nitrogênio é gasoso em condições ambientes, mas pertence a outro grupo da tabela periódica.', 'São gases nobres na tabela periódica', 'São halogênios na tabela periódica', 'São calcogênios na tabela periódica', 'São elementos do grupo do nitrogênio na tabela periódica'],
    ['Júpiter', 'Saturno', 'Urano', 'Marte', 'Marte fica por dentro do cinturão principal de asteroides.', 'Orbitam o Sol além do cinturão principal de asteroides', 'Orbitam o Sol entre a Terra e o cinturão principal de asteroides', 'Orbitam o Sol entre Vênus e Marte', 'Orbitam o Sol mais perto que Vênus'],
    ['Orca', 'Baleia-jubarte', 'Golfinho-nariz-de-garrafa', 'Peixe-boi', 'O peixe-boi é um sirênio. Os outros três são cetáceos.', 'São mamíferos da ordem dos cetáceos', 'São mamíferos da ordem dos sirênios', 'São mamíferos do grupo dos pinípedes', 'São mamíferos da família das lontras'],
  ],
};

export const intruderHardChallenges = Object.fromEntries(Object.entries(intruderHardRows).map(([theme, cards]) => [
  theme,
  cards.map(([a, b, c, odd, reason, rule, ...decoys]) => ({ members: [a, b, c], odd, reason, rule, decoys })),
]));
