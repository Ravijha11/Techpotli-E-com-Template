update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'::jsonb
where email in ('borer69045@mugstock.com','upadhyaysandesh28@gmail.com');
