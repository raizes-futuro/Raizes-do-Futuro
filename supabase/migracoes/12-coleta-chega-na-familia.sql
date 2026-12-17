-- ===========================================================================
-- MIGRAÇÃO 12 — A coleta do celular, aprovada, vira entrega da família
--
-- ── O PROBLEMA ────────────────────────────────────────────────────────────
-- O app de campo grava em `evidencias_coleta`. A renda da família e a lista
-- "Suas entregas" do app dela saem de `coletas`. Nada levava de uma para a
-- outra: alguém precisava lançar a mesma coleta de novo no painel.
--
-- ── O QUE ESTA MIGRAÇÃO FAZ ───────────────────────────────────────────────
--   1. `evidencias_coleta.familia_id`: de qual família é a coleta. Opcional, só
--      o número, gravado no envio. Ninguém muda depois (o GRANT de UPDATE da 07
--      só alcança as colunas da revisão).
--   2. `coletas.evidencia_id`: de qual evidência a entrega nasceu. É único, e é
--      o que garante UMA entrega por coleta, mesmo aprovando duas vezes.
--   3. Um gatilho: quando a conferência APROVA uma coleta com família, a entrega
--      nasce já validada. Quem validou foi a pessoa que aprovou.
--
-- NENHUM DINHEIRO É CRIADO AQUI. A entrega só diz quantos quilos são de quem. O
-- valor continua vindo da venda: 60%, divididos pelos quilos validados.
--
-- ── DUAS RECUSAS DE PROPÓSITO ─────────────────────────────────────────────
--   · aprovar coleta de família SEM AUTORIZAÇÃO ATIVA dá erro. Aprovar calado
--     faria o trabalho dela sumir; criar a entrega usaria dado sem autorização.
--   · rejeitar uma coleta que já gerou renda dá erro. Antes da renda, trocar a
--     decisão para "rejeitado" retira a entrega.
--
-- Rode no SQL Editor, depois da 06, da 07 e da 11, e ANTES de publicar o app que
-- pergunta a família. Idempotente. Coletas antigas não mudam.
-- ===========================================================================

begin;

-- Sem FK, pela mesma razão da 06: a coleta é feita em campo e não pode ser
-- recusada por causa do cadastro. Quem confere o cadastro é a aprovação.
alter table evidencias_coleta add column if not exists familia_id bigint;
comment on column evidencias_coleta.familia_id is
  'Família de quem é a coleta, escolhida no celular. Fora do conteúdo assinado. '
  'NULL = não é de família cadastrada.';

alter table coletas add column if not exists evidencia_id uuid;
create unique index if not exists coletas_evidencia_unica on coletas (evidencia_id)
  where evidencia_id is not null;
comment on column coletas.evidencia_id is
  'Coleta do app de campo que deu origem a esta entrega. Só o gatilho da '
  'conferência preenche.';

-- `evidencia_id` é reservado ao gatilho: quem registra pelo painel não pode
-- ocupar o lugar de uma coleta que ainda vai ser aprovada.
drop policy if exists col_registrar on coletas;
create policy col_registrar on coletas for insert to authenticated
  with check (
    meu_papel() in ('coletor','validador','gestor')
    and (meu_papel() <> 'coletor' or status = 'pendente')
    and evidencia_id is null
  );

create or replace function levar_coleta_para_familia() returns trigger
  language plpgsql security definer set search_path = public as
$$
declare
  cod     text;
  entrega coletas;
begin
  if new.familia_id is null then return new; end if;

  if new.revisao->>'decisao' = 'aprovado' then
    select codigo into cod from familias where id = new.familia_id;
    if cod is null or not consentida(new.familia_id) then
      raise exception 'Esta família não tem autorização ativa. Renove a autorização antes de aprovar, ou rejeite a coleta.'
        using errcode = 'P0001';
    end if;

    insert into coletas (id, coletor, material, kg, local, data, status, signature, evid_hash, familia_id, evidencia_id)
    values (
      -- mesmo formato do painel: milissegundos + sufixo aleatório
      (extract(epoch from clock_timestamp()) * 1000)::bigint * 1000 + floor(random() * 1000)::bigint,
      cod,
      -- os nomes que o painel e o app da família usam
      case new.material
        when 'PET' then 'Plástico PET'
        when 'plastico' then 'Plástico misto'
        when 'aluminio' then 'Alumínio'
        when 'vidro' then 'Vidro'
        when 'papelao' then 'Papel/Papelão'
        else 'Outros'
      end,
      new.peso_kg,
      coalesce(nullif(left(new.revisao->>'local', 120), ''), 'Local não informado'),
      new.data_lote, 'validada', new.hash_conteudo, substr(new.hash_conteudo, 3),
      new.familia_id, new.id)
    on conflict (evidencia_id) where evidencia_id is not null do nothing;
    return new;
  end if;

  -- rejeitada: se já tinha virado entrega, desfaz, desde que não tenha gerado renda
  select * into entrega from coletas where evidencia_id = new.id;
  if found then
    if exists (select 1 from vendas where entrega.id = any (origem))
       or exists (select 1 from transacoes where meta->>'coletaId' = entrega.id::text) then
      raise exception 'Esta coleta já gerou renda para a família e não pode mais ser rejeitada.'
        using errcode = 'P0001';
    end if;
    delete from coletas where id = entrega.id;
  end if;
  return new;
end $$;

revoke all on function levar_coleta_para_familia() from public, anon, authenticated;

drop trigger if exists coleta_para_familia on evidencias_coleta;
create trigger coleta_para_familia after update of revisao on evidencias_coleta
  for each row execute function levar_coleta_para_familia();

commit;

-- A API precisa reler as colunas novas.
notify pgrst, 'reload schema';

-- ---------------------------------------------------------------- conferência
-- Deve voltar 3 linhas.
select 'coluna evidencias_coleta.familia_id' as existe from information_schema.columns
 where table_name = 'evidencias_coleta' and column_name = 'familia_id'
union all
select 'coluna coletas.evidencia_id' from information_schema.columns
 where table_name = 'coletas' and column_name = 'evidencia_id'
union all
select 'gatilho coleta_para_familia' from pg_trigger where tgname = 'coleta_para_familia';
