# Checklist de conferência — consulta à BNCC Computação

Referência: planejamento aprovado e `BNCCComputaoCompletodiagramado.pdf`. Os itens marcados foram verificados no escopo descrito; itens abertos incluem trabalho pendente ou verificação ainda insuficiente.

## Fonte e transcrição

- [x] O PDF original está presente e a cópia preparada para hospedagem tem o mesmo SHA-256.
- [x] Uma leitura independente identificou 141 códigos no PDF e 141 na base, sem códigos extras ou ausentes e com as páginas físicas corretas.
- [x] `EF05CO011` está preservado com essa grafia e associado às páginas físicas 36–37.
- [x] Premissas e competências foram comparadas com uma segunda extração do PDF, ignorando diferenças de espaços e quebras de linha.
- [x] O conteúdo das tabelas foi comparado com uma segunda extração por célula. Nove casos apontaram diferenças em caracteres de hífen, verificadas nas páginas originais; os hifens foram preservados na base. Essa comparação usa coordenadas de células comuns e não comprova, por si só, a associação visual de todas as linhas.
- [x] Foram comparados 80 campos compartilhados de competência ou habilidade geral com uma segunda leitura, sem divergências identificadas.
- [x] Foram comparados os eixos de 115 registros e os objetos de conhecimento de 104 registros com uma segunda leitura do PDF. A capitalização dos eixos foi corrigida para seguir o documento.
- [x] Foram corrigidas associações com múltiplas linhas em `EF15CO02`, `EF15CO05` e `EF07CO01`, e a quebra de palavra em objetos de `EF09CO06` a `EF09CO09`.
- [x] Conferir visualmente os 141 registros e seus campos contra as páginas originais, além das três seções introdutórias. O acompanhamento por grupos está em `PROGRESSO_REVISAO.md`.
- [x] Conferir visualmente a associação entre habilidades ou objetivos e as linhas de explicações e exemplos nos 33 pares de páginas com tabelas, incluindo as três associações que abrangem duas linhas.
- [x] A interface informa que a transcrição foi conferida e mantém acesso ao PDF original.

## Consultas e navegação

- [x] Busca por código foi testada com `EI03CO02`; o acesso direto por `#registro=EI03CO02` abriu o registro.
- [x] Busca nos exemplos por “Cookie Monsters Foodie Truck” retornou o registro correspondente em teste de navegador.
- [x] Uma busca por frase que atravessa quebra de linha retornou `EI03CO02` no reteste.
- [ ] Testar explicitamente no navegador as buscas por `EI03CO01` e `EF05CO011`, incluindo abertura dos detalhes e dos links das páginas correspondentes.
- [x] O filtro por etapa e a troca direta entre etapas foram testados; uma falha encontrada nesse seletor foi corrigida e retestada.
- [ ] Validar sistematicamente a interseção dos filtros com conjuntos de resultados previamente conferidos, incluindo as seções do Ensino Fundamental por ano e por etapa e os campos disponíveis em cada etapa.
- [x] A alternância entre lista e tabela foi testada com o registro aberto e selecionado em uma busca.
- [ ] Comparar o conjunto completo e a contagem nas duas visualizações para diferentes combinações de busca e filtros.
- [x] A comparação de `EI03CO02` com `EM13CO01` foi exercitada no navegador, inclusive em largura de 320 pixels.
- [ ] Conferir todos os campos e referências exibidos na comparação com os registros e testar a remoção e o retorno à consulta em diferentes situações.
- [x] O índice de seções e os links para o PDF estão implementados; a interface informa página física e impressa.
- [ ] Percorrer todo o índice na ordem original e verificar abertura das páginas do PDF no ambiente de hospedagem final, incluindo o PDF completo.
- [ ] Indicar ao usuário em qual campo a expressão pesquisada foi encontrada. A pesquisa abrange os campos, mas a interface atual não identifica a correspondência por campo.
- [ ] Testar explicitamente o estado sem resultados e a pesquisa nas premissas e competências.

## Responsividade e acessibilidade

- [x] Os testes de navegador abrangeram larguras de 320, 390, 768 e 1440 pixels, sem transbordamento horizontal global observado.
- [x] Lista, tabela e comparação foram exercitadas em larguras reduzidas; os registros comparados ficaram organizados para a tela estreita.
- [x] O tamanho do texto principal dos registros e dos controles foi aumentado; o reteste não apontou transbordamento global nas larguras verificadas.
- [ ] Verificar as seis consultas em celulares e tablets reais ou em emulação de dispositivos, nas orientações retrato e paisagem, incluindo mudança de orientação com estado preservado.
- [ ] Percorrer todas as ações por teclado e verificar foco, ampliação do texto e uso por toque. Não foi feita auditoria formal de acessibilidade.
- [ ] Verificar a navegação e a ampliação do PDF em dispositivos móveis e no ambiente publicado.

## Execução e publicação

- [x] `node --check app.js` passou. A base JSON contém 141 códigos únicos, todos com enunciado e exemplos; as explicações do Ensino Fundamental e Médio estão preenchidas.
- [x] Os testes de navegador carregaram os arquivos locais por interceptação. Eles verificam a interface, mas não comprovam o funcionamento da hospedagem pública.
- [x] Há instruções de execução local em `README.md`; os arquivos de interface, dados e PDF foram copiados para a pasta preparada para hospedagem, com hashes coincidentes.
- [ ] Publicar o site e verificar o acesso público sem login, o carregamento dos arquivos e os links do PDF na URL real.
- [x] Concluir a revisão visual integral da transcrição extraída.

A sincronização com a hospedagem foi rejeitada pela revisão automática: a conferência visual ainda estava pendente e não havia autorização específica para enviar o PDF à hospedagem. Não houve publicação.
