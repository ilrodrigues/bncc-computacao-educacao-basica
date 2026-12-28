# Consulta à BNCC Computação

Site para consultar o documento `BNCCComputaoCompletodiagramado.pdf` presente nesta pasta. A interface permite buscar e filtrar registros, alternar entre lista e tabela, comparar itens e acessar as páginas da fonte.

## Executar no computador

Na pasta do projeto, execute:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Abra `http://127.0.0.1:8000/` no navegador. Mantenha o terminal aberto enquanto usar o site; para encerrá-lo, pressione `Ctrl+C`.

O site precisa ser servido por HTTP para carregar os dados. Para disponibilizá-lo publicamente, hospede juntos o HTML, o CSS, o JavaScript, a pasta `data` e o PDF original.

## Fonte e revisão

Os dados em `data/bncc.json` são derivados do PDF local. Cada registro aponta para as páginas físicas do documento; a numeração impressa aparece na interface. O script em `scripts/` permite reproduzir a extração e requer `pdfplumber`. A extração automática deve ser conferida com as páginas originais, especialmente em tabelas com células compartilhadas ou continuação na página seguinte.
