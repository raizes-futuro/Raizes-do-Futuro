-- ===========================================================================
-- MIGRAÇÃO 11 — Material "plastico" nas coletas do celular
--
-- ── O QUE MUDA ────────────────────────────────────────────────────────────
-- O app de campo passa a ter seis materiais. O novo é `plastico`: todo plástico
-- que não é garrafa PET (sacola, filme, pote, tampa, copo). Antes, ele era
-- registrado como `outros`.
--
-- A tabela `evidencias_coleta` (migração 07) tem uma regra (CHECK) com a lista
-- de materiais aceitos. Esta migração troca a regra por uma que inclui o novo.
-- Nenhuma linha é alterada: o que já foi registrado continua como está.
--
-- ── ORDEM ─────────────────────────────────────────────────────────────────
-- APLIQUE ANTES de publicar o app com o botão "Plástico". Sem ela, a base
-- recusa essas coletas. Aplicar antes não atrapalha o app atual.
--
-- Rode no SQL Editor, depois da 07. Idempotente: rodar de novo não muda nada.
-- Não depende da 08, da 09 nem da 10.
-- ===========================================================================

begin;

-- nome que o Postgres dá à regra criada junto da coluna, na 07
alter table evidencias_coleta drop constraint if exists evidencias_coleta_material_check;

alter table evidencias_coleta add constraint evidencias_coleta_material_check
  check (material in ('PET','plastico','aluminio','vidro','papelao','outros'));

commit;

-- ---------------------------------------------------------------- conferência
-- Deve voltar UMA linha, e a lista tem de conter 'plastico'.
select conname as regra, pg_get_constraintdef(oid) as materiais_aceitos
  from pg_constraint
 where conrelid = 'evidencias_coleta'::regclass
   and contype = 'c'
   and pg_get_constraintdef(oid) like '%papelao%';
