-- Sepia.lab: tabela do progresso na nuvem, no mesmo projeto Supabase do Coral.py e do Silk.web
-- (a conta é a mesma da Code Fauna; cada jogo guarda o próprio progresso numa tabela).
-- Rode no SQL Editor do Supabase (New query -> cole -> Run). Pode rodar de novo sem problema.

------------------------------------------------------------------------------------------
-- 1. Progresso de quem entra com Google, GitHub ou Microsoft (cada pessoa só lê e grava a própria linha)
------------------------------------------------------------------------------------------
create table if not exists public.progresso_sepia (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  dados      jsonb not null default '{}'::jsonb,
  atualizado timestamptz not null default now()
);
-- limite de tamanho: o progresso dos 18 mundos, com caderno e notas, cabe com folga em 200 KB
alter table public.progresso_sepia drop constraint if exists progresso_sepia_tamanho;
alter table public.progresso_sepia add constraint progresso_sepia_tamanho check (pg_column_size(dados) < 200000);

grant select, insert, update, delete on public.progresso_sepia to authenticated;
alter table public.progresso_sepia enable row level security;

drop policy if exists "ler o proprio progresso" on public.progresso_sepia;
create policy "ler o proprio progresso" on public.progresso_sepia
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "criar o proprio progresso" on public.progresso_sepia;
create policy "criar o proprio progresso" on public.progresso_sepia
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "atualizar o proprio progresso" on public.progresso_sepia;
create policy "atualizar o proprio progresso" on public.progresso_sepia
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "apagar o proprio progresso" on public.progresso_sepia;
create policy "apagar o proprio progresso" on public.progresso_sepia
  for delete to authenticated using (auth.uid() = user_id);

------------------------------------------------------------------------------------------
-- 2. Apagar a própria conta: a mesma função do Coral.py e do Silk.web (idêntica, pode rodar de novo).
--    O progresso dos três jogos some junto (on delete cascade).
------------------------------------------------------------------------------------------
create or replace function public.apagar_minha_conta()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'é preciso estar logado';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.apagar_minha_conta() from public, anon;
grant execute on function public.apagar_minha_conta() to authenticated;

------------------------------------------------------------------------------------------
-- 3. Métricas anônimas: a mesma tabela eventos do Coral.py, do Silk.web e do Hermit.rs, com jogo = 'lab'.
--    A tabela e a função painel já existem (code-fauna-tudo.sql). Aqui só se libera o 'lab' (e os
--    códigos dos próximos jogos, para ninguém precisar mexer nisso de novo) na regra da coluna jogo.
--    Sem nome, e-mail, IP ou identificador; ninguém lê a tabela pela API, só os números agregados.
------------------------------------------------------------------------------------------
alter table public.eventos drop constraint if exists eventos_jogo;
alter table public.eventos drop constraint if exists eventos_jogo_check;
alter table public.eventos add constraint eventos_jogo
  check (jogo in ('py', 'web', 'lab', 'rs', 'sql', 'flow', 'sec', 'net', 'sh', 'math', 'ux'));
