# Guache

Plano de estudos para quem vai prestar Fuvest, Unicamp, Unesp, Enem, UFPR ou UFRGS. Guache é a tinta que vai na cara de quem passa.

**Abrir o site:** https://gabriel-ribeiro-borba.github.io/guache/

## O que ele faz

- Meta de acertos a partir das notas de corte dos últimos anos.
- Cronograma até o dia da prova, conforme as horas livres de cada dia.
- **Como cai**: tipo de exercício, assuntos por ano e dicas, a partir de 2.232 questões de 2021 a 2025 e de 389 questões da 2ª fase da Fuvest e da Unicamp.
- **Rotina**: revisão de erros em 1, 3, 7 e 21 dias, prazos e fechamento da semana.

## Privacidade

Não há conta nem servidor. O progresso fica no navegador. Para trocar de aparelho, use o código em Rotina.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html`, `style.css`, `app.js` | A página, sem etapa de build |
| `data.js` | Notas de corte, porcentagens, formatos e fontes |
| `comocai.json` | Classificação das questões e dicas |

Para rodar: `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

## Sobre os dados

As fontes aparecem no próprio site, junto de cada número. A classificação das questões foi feita por IA e pode ter erros. O site guarda só o começo de cada enunciado, para ajudar a localizar a questão na prova oficial. As bases usadas incluem [BLUEX](https://huggingface.co/datasets/portuguese-benchmark-datasets/BLUEX), [BLUEX-v2](https://huggingface.co/datasets/Tropic-AI/BLUEX-v2) (CC BY 4.0) e [Atlas Enem](https://huggingface.co/datasets/jpjunho/atlas-enem).

Site independente, sem vínculo com Fuvest, Comvest, Vunesp, Inep ou universidades.
