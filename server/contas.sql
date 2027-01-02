-- Rode no Supabase (SQL Editor) ANTES de publicar o servidor novo.
create table if not exists contas (
  email text primary key,
  principal_device text not null,
  trocado_em timestamptz,
  criado_em timestamptz not null default now()
);
alter table contas enable row level security;

-- Usuários atuais: vincula cada e-mail ao último aparelho que confirmou o código.
insert into contas (email, principal_device)
select e.email, e.device_id::text
from emails_recuperacao e
join aparelhos a on a.device_id::text = e.device_id::text
where e.verificado and e.device_id is not null
on conflict (email) do nothing;
