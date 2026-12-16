# Segurança

O Raízes do Futuro guarda dados de famílias e de crianças. Uma falha de segurança aqui afeta pessoas de verdade. Por isso, pedimos que qualquer problema chegue primeiro à equipe, em particular, e não numa issue pública.

## Como avisar

- **Pelo GitHub:** aba **Security** do repositório → **Report a vulnerability**. O aviso fica visível só para a equipe.
- **Por e-mail:** faleconosco.raizesdofuturo@gmail.com, com "Segurança" no assunto.

Conte o que encontrou, como reproduzir e o que alguém conseguiria fazer com isso. **Não** mande dados reais de famílias, nem mesmo como exemplo: um print com o nome tapado já basta.

## O que acontece depois

- Respondemos em até 5 dias úteis, confirmando que recebemos.
- Corrigimos numa branch própria, com PR revisado e as checagens do CI passando, antes de falar do assunto em público.
- Se você quiser, citamos o seu nome quando a correção sair.

## O que já roda em todo PR

| Checagem | O que barra |
| --- | --- |
| CI: lint, tipos, testes e build | código quebrado ou fora das regras |
| `npm audit` | dependência do site com falha alta ou crítica |
| Revisão de dependências | PR que **adiciona** uma dependência com falha alta ou crítica |
| CodeQL | padrão de código inseguro (injeção, XSS e parecidos) |
| Secret scanning com push protection | senha ou chave de API no código, já no `git push` |
| Dependabot | avisa de falha nova numa dependência e abre PR de atualização toda semana |

A `main` é protegida: nada entra sem PR e sem as checagens obrigatórias passando. Detalhes em [docs/ARQUITETURA.md](docs/ARQUITETURA.md#qualidade-e-segurança).

## Versão coberta

Só a versão publicada, que é a da branch `main`.
