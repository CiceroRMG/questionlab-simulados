# QuestionLab Simulados

Site gratuito de questões e simulados para estudantes da rede pública. Projeto da disciplina
Atividade Extensionista III (UNINTER, Bacharelado em Sistemas de Informação).

- Estudante: gera um simulado por disciplina, responde e vê a explicação na hora.
- Professor: cria questões e envia a lista para a turma por link, sem servidor nem cadastro.
- Matemática: parte das questões é gerada na hora, com números diferentes a cada simulado.

Site: https://cicerormg.github.io/questionlab-simulados/

## Rodar

```bash
docker build -t questionlab-simulados . && docker run --rm -p 8080:80 questionlab-simulados
```

Abra http://localhost:8080. Testes: `npm test` (Node 22, sem dependências).

## Contribuir

Adicione a questão no fim de `questoes.js` e abra um pull request. Os testes conferem o formato.
