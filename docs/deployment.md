# Deployment

The production build is a folder of static files (`dist/`). The live site serves it
with nginx on an Ubuntu VPS, while the database, images and admin login stay on
Supabase. Any static host works the same way, as long as unknown paths fall back to
`index.html`, because the app uses client-side routing.

## 1. Prepare the server (once)

[`deploy/server-setup.sh`](../deploy/server-setup.sh) sets up a fresh Ubuntu 24.04
server: system updates, nginx, a firewall that allows only SSH, HTTP and HTTPS, and
an nginx site for the catalogue. Set `DOMAIN` at the top of the script, then run it
on the server as root.

To do it by hand instead, install nginx and use
[`deploy/nginx.conf.example`](../deploy/nginx.conf.example) as the site config. It:

- serves `index.html` for every route, so `/admin` and `/login` survive a refresh;
- caches the fingerprinted files under `/assets/` for a year;
- never caches `index.html`, so a new deploy is picked up straight away.

### Log in with an SSH key, not a password

Install your public key first and confirm that key login works before you change
anything else:

```bash
ssh-copy-id root@your-server
ssh -o PasswordAuthentication=no root@your-server true
```

Then, on the server, turn password logins off:

```bash
cat > /etc/ssh/sshd_config.d/00-no-passwords.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
EOF
sshd -t && systemctl reload ssh
sshd -T | grep -Ei '^(passwordauthentication|kbdinteractiveauthentication|permitrootlogin) '
```

The file name starts with `00-` on purpose. sshd keeps the first value it reads for
each setting, and cloud images often ship a `50-cloud-init.conf` that switches
password logins on. The last command prints the values sshd actually uses.

Keep your current session open and try a new connection in a second terminal before
you close it.

## 2. Point the domain at the server and add HTTPS

Create DNS `A` records for the domain and its `www` name that point at the server.
Once they resolve, request a certificate on the server:

```bash
certbot --nginx -d example.com -d www.example.com --redirect
```

Certbot adds the HTTPS settings to the nginx site and renews the certificate
automatically.

## 3. Deploy

`.env` must hold the Supabase URL and publishable key before you build, because Vite
bakes them into the bundle. Then, from the project folder:

```bash
./deploy.sh
```

The script installs dependencies, builds the app and copies `dist/` to the server
with `rsync --delete`. Its defaults point at the live site. Override them for another
server:

```bash
SERVER_USER=deploy SERVER_HOST=example.com REMOTE_DIR=/var/www/katapp ./deploy.sh
```

## What needs a deploy

| Change | Where | Deploy needed |
|---|---|---|
| Products, categories, images, prices | `/admin` in the browser | No |
| Layout, styling, interface text, new features | Code in `src/` | Yes |
