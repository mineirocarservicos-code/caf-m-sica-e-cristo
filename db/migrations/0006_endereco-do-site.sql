-- Endereço oficial do site (usado nos links permanentes, QR Codes e notificações)
insert into public.site_settings (key, value)
values ('site', jsonb_build_object('site_url', 'https://cafemusicaecristo.com.br'))
on conflict (key) do update
set value = case
  when coalesce(public.site_settings.value->>'site_url', '') = ''
    then public.site_settings.value || jsonb_build_object('site_url', 'https://cafemusicaecristo.com.br')
  else public.site_settings.value
end;
