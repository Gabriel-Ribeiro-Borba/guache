# Guache

Plano de estudos para quem vai prestar Fuvest, Unicamp, Unesp, Enem, UFPR ou UFRGS. Guache é a tinta que vai na cara de quem passa.

**Abrir o site:** https://gabriel-ribeiro-borba.github.io/guache/

## O que ele faz

- Meta de acertos a partir das notas de corte dos últimos anos.
- Cronograma até o dia da prova, conforme as horas livres de cada dia.
- **Bloco guiado**: Começar abre um resumo curto, cinco questões do assunto, da prova escolhida primeiro, e a correção.
- **Meta em degraus**: mostra onde você está e qual é o próximo passo até a meta.
- **Proteger o progresso**: cópia em arquivo ou código, aviso no iPhone e opção de desfazer.
- **Questões**: 42.034 questões reais com gabarito, de 39 vestibulares, com busca por palavra e filtro por matéria, assunto, vestibular e ano. Cerca de 12 mil dá para fazer no próprio site. As outras abrem a prova original, e o site corrige a resposta. Há também 436 questões criadas, com resolução e sempre identificadas como criadas.
- **Prova completa**: 673 provas com cartão-resposta, tempo e correção na hora.
- **Teste inicial, treino do dia e simulado curto**, montados pelo peso de cada assunto na prova escolhida.
- **Erros e cartões**: revisão espaçada das questões erradas e de 1.054 cartões de pergunta e resposta.
- **Redação**, com os temas de 2016 a 2026.
- **Matérias**: o que cai e como cai, a partir de 6.881 questões de 2016 a 2027 e de 389 questões da 2ª fase da Fuvest e da Unicamp. Mostra o que subiu e o que caiu nas três últimas edições.
- **Por vestibular**: escolha a prova e a matéria e comece a treinar. O ITA, por exemplo, tem 1.680 questões.
- **Trocar de meta**: muda curso e faculdade sem apagar o progresso, e guarda as metas anteriores.
- **Seu quadro, meta semanal, estimativa de nota, anotações, desafio por link e lista para imprimir.**
- **Plano**: cronograma, prazos e fechamento da semana.

## Privacidade

Não há conta nem servidor. O progresso fica no navegador. Para trocar de aparelho, use o código em Plano, Semana e prazos.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html`, `style.css`, `app.js` | A página, sem etapa de build |
| `data.js` | Notas de corte, porcentagens, formatos e fontes |
| `comocai.json`, `inc.js` | Classificação das questões, contagens por assunto e dicas |
| `ab/` | Começo dos enunciados, para localizar a questão |
| `c/` | Questões criadas, com resolução |
| `ac.json`, `bu/` | Acervo dos outros vestibulares e índice da busca |
| `r/` | Resumos e cartões de revisão |
| `sw.js`, `app.webmanifest` | Instalar no celular e usar sem internet |
| `t/`, `q/` | Questões reais em texto e em imagem |

Para rodar: `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

## Sobre os dados

As fontes aparecem no próprio site, junto de cada número. A classificação das questões foi feita por IA e pode ter erros. No acervo dos outros vestibulares, matéria e assunto foram atribuídos por classificação automática. As questões que dependem de textos de outros autores não são copiadas: o site leva à prova original. Parte do acervo usa o gabarito do Curso Objetivo, que não é oficial, e o site avisa em cada questão. As questões criadas foram escritas e revisadas por IA. Faltam no levantamento a UFPR de 2016 a 2019 e de 2021, a UFRGS de 2021 e parte das edições recentes das duas. As bases usadas incluem [banco-de-questoes](https://huggingface.co/datasets/bsvaz/banco-de-questoes), [BLUEX](https://huggingface.co/datasets/portuguese-benchmark-datasets/BLUEX), [BLUEX-v2](https://huggingface.co/datasets/Tropic-AI/BLUEX-v2) (CC BY 4.0) e [Atlas Enem](https://huggingface.co/datasets/jpjunho/atlas-enem).

Site independente, sem vínculo com Fuvest, Comvest, Vunesp, Inep ou universidades.
