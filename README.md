# QuestionLab

Site gratuito de lições e simulados para estudantes de graduação, com foco nas disciplinas básicas dos
cursos da UDESC ESAG. Projeto da disciplina Atividade Extensionista III (UNINTER, Bacharelado em Sistemas
de Informação). É independente, sem vínculo oficial com a UDESC.

- Trilha: 12 lições de Administração, Economia, Administração Pública e Métodos Quantitativos, com pontos,
  estrelas e sequência de dias. O progresso fica salvo só no navegador.
- Simulado: 5 ou 10 questões, com a explicação logo depois da resposta.
- Docentes: criam questões e enviam a lista para a turma por link, sem servidor nem cadastro.
- Métodos Quantitativos: parte das questões é gerada na hora, com números diferentes.

Site: https://cicerormg.github.io/questionlab-simulados/

## Rodar

```bash
docker build -t questionlab-simulados . && docker run --rm -p 8080:80 questionlab-simulados
```

Abra http://localhost:8080. Testes: `npm test` (Node 22, sem dependências).

## Contribuir

Adicione a questão no fim de `questoes.js` e abra um pull request. Os testes conferem o formato.

Fonte: Nunito, licença SIL OFL 1.1 (`fontes/LICENCA-NUNITO.txt`).
