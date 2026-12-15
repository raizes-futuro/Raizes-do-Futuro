-- ===========================================================================
-- MIGRAÇÃO 10 — Aceite do termo por quem coleta
--
-- Guarda quem aceitou, qual versão, o hash do texto exato e quando; e a
-- retirada, que é direito da pessoa. E passa a EXIGIR aceite em vigor para uma
-- foto entrar no armazenamento: a tela já não envia sem ele, e aqui o banco
-- também não recebe.
--
-- Não confundir com `consentimentos`, que é o termo da FAMÍLIA, registrado pela
-- operação. Este é aceito pela própria pessoa, na conta dela.
--
-- Rode no SQL Editor, depois da 08. Idempotente. Se um dia rodar a 08 de novo,
-- rode esta em seguida: a 08 recria a regra das fotos sem a exigência do aceite.
-- ===========================================================================

create table if not exists public.aceites_coletor (
  id            uuid primary key,
  user_id       uuid not null default auth.uid() references auth.users(id),
  versao_termo  text not null,
  termo_hash    text not null check (termo_hash ~ '^[0-9a-f]{64}$'),  -- SHA-256 do texto
  aceito_em     timestamptz not null,                -- relógio do aparelho
  recebido_em   timestamptz not null default now(),  -- relógio do servidor
  retirado_em   timestamptz
);

comment on table public.aceites_coletor is
  'Aceite do termo por quem coleta. Append-only, exceto a retirada.';

create index if not exists aceites_por_pessoa on public.aceites_coletor (user_id);

alter table public.aceites_coletor enable row level security;

revoke all on public.aceites_coletor from anon, authenticated;
grant select on public.aceites_coletor to authenticated;
-- sem recebido_em nem retirado_em: o carimbo é do servidor, e ninguém nasce retirado
grant insert (id, user_id, versao_termo, termo_hash, aceito_em) on public.aceites_coletor to authenticated;
grant update (retirado_em) on public.aceites_coletor to authenticated;
grant select on public.aceites_coletor to service_role;  -- o retreino consulta as retiradas

drop policy if exists aceite_registrar on public.aceites_coletor;
create policy aceite_registrar on public.aceites_coletor for insert to authenticated
  with check (user_id = auth.uid() and public.meu_papel() is not null);

drop policy if exists aceite_ler on public.aceites_coletor;
create policy aceite_ler on public.aceites_coletor for select to authenticated
  using (user_id = auth.uid() or public.meu_papel() in ('validador','gestor'));

-- Só a própria pessoa retira, e retirada não se desfaz: aceitar de novo é outra linha.
drop policy if exists aceite_retirar on public.aceites_coletor;
create policy aceite_retirar on public.aceites_coletor for update to authenticated
  using (user_id = auth.uid() and retirado_em is null)
  with check (user_id = auth.uid() and retirado_em is not null);

-- A regra da 08, mais a última condição.
drop policy if exists fotos_coleta_enviar on storage.objects;
create policy fotos_coleta_enviar on storage.objects for insert to authenticated
  with check (
    bucket_id = 'fotos-coleta'
    and public.meu_papel() in ('coletor','validador','gestor')
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
    and exists (
      select 1 from public.evidencias_coleta e
      where e.id::text = left(name, 36) and e.enviado_por = auth.uid()
    )
    and exists (
      select 1 from public.aceites_coletor a
      where a.user_id = auth.uid() and a.retirado_em is null
    )
  );
