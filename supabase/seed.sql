-- Local development only: the timed jobs call the dev server on the host machine.
select vault.create_secret('http://host.docker.internal:3000', 'site_url');
select vault.create_secret('local-cron-secret-change-me', 'cron_secret');
