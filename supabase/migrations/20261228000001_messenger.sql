-- Messenger: usuario (o ID numérico) de la página de Facebook para el enlace m.me. Vacío = no se muestra el botón.
alter table public.store_settings add column messenger_username text
  check (messenger_username is null or messenger_username ~ '^[A-Za-z0-9.]{5,50}$');
grant update (messenger_username) on public.store_settings to authenticated;
