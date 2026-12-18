import { Capa } from './Capa';
import { PaginaDoSite } from './PaginaDoSite';
import { Ciclo } from './secoes/Ciclo';
import { Cofre } from './secoes/Cofre';
import { Compromissos } from './secoes/Compromissos';
import { Equipe } from './secoes/Equipe';
import { Metas } from './secoes/Metas';
import { PerguntasFrequentes } from './secoes/PerguntasFrequentes';
import { Problema } from './secoes/Problema';
import { ProximoPasso } from './secoes/ProximoPasso';
import { SecaoApp } from './secoes/SecaoApp';

/* ---------------------------------------------------------------------------
   A página inicial, conforme o protótipo e a skill de design.

   A ordem segue a regra da equipe para explicar o projeto: capa → problema →
   compromissos → como funciona (ciclo) → Fundo Infância (cofre) → app →
   metas → próximo passo → equipe → perguntas.
--------------------------------------------------------------------------- */

export default function PaginaInicial() {
  return (
    <PaginaDoSite idCapa="inicio">
      <Capa id="inicio" />
      <Problema />
      <Compromissos />
      <Ciclo />
      <Cofre />
      <SecaoApp />
      <Metas />
      <ProximoPasso />
      <Equipe />
      <PerguntasFrequentes />
    </PaginaDoSite>
  );
}
