# Deploying Pharma Parichay on Hostinger (KVM VPS)

> **Important:** Use **Hostinger KVM VPS** (Ubuntu 24.04). Do **not** use Shared/PHP Web Hosting — this app requires Node.js 24, `sharp`, and wildcard subdomain routing (`*.pharmaparichay.com`).

---

## 1. Before You Start
1. **MongoDB Atlas → Network Access:** Add your Hostinger VPS public IP address so MongoDB connections succeed.
2. **Cloudflare DNS (`pharmaparichay.com`):** Add these `A` records pointing to your VPS IP (keep Resend's existing `TXT` and `CNAME` records untouched):
   - `A` · `@` → `<VPS_IP>` (Proxied or DNS only)
   - `A` · `www` → `<VPS_IP>`
   - `A` · `cname` → `<VPS_IP>` (**DNS only** — grey cloud, used by store custom domains)
   - `A` · `*` → `<VPS_IP>` (**DNS only** if using Caddy wildcard SSL on VPS)

---

## 2. Upload & Configure on VPS

Upload `pharma-parichay-deploy.zip` to `/var/www/pharma-parichay` (via SFTP / Hostinger File Manager / `scp`) and unzip:

```bash
mkdir -p /var/www/pharma-parichay
cd /var/www/pharma-parichay
unzip pharma-parichay-deploy.zip
```

Edit `.env.local` for production (replace `localhost:3001` and add your VPS IP):

```env
NEXT_PUBLIC_SITE_URL=https://pharmaparichay.com
NEXT_PUBLIC_ROOT_DOMAIN=pharmaparichay.com
NEXT_PUBLIC_CNAME_TARGET=cname.pharmaparichay.com
NEXT_PUBLIC_SERVER_IP=<YOUR_VPS_IP>
NEXT_PUBLIC_SUBDOMAINS=1
```

---

## 3. Option A — Run with Node.js 24 + PM2 (Recommended)

```bash
# Install Node.js 24
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install dependencies & build
npm ci --no-audit --no-fund
npm run build

# Run Next.js standalone server with PM2
sudo npm install -g pm2
cp -r public .next/standalone/public
cp -r .next/static .next/standalone/.next/static
cp .env.local .next/standalone/.env.local
pm2 start .next/standalone/server.js --name pharma-parichay --env production
pm2 save
pm2 startup
```

*(Note: Alternatively, `pm2 start npm --name pharma-parichay -- start` also works if `output: "standalone"` is removed, but copying `public` + `.next/static` + `.env.local` into `.next/standalone` is faster and uses less RAM.)*

---

## 3. Option B — Run with Docker Compose

```bash
docker compose up -d --build app
```

The app will listen on port `3000` (`http://127.0.0.1:3000`).

---

## 4. Reverse Proxy & Wildcard SSL (Nginx or Caddy)

Install **Caddy** (automatically handles HTTPS for `pharmaparichay.com`, `*.pharmaparichay.com` with the Cloudflare DNS plugin, and store custom domains via On-Demand TLS) and proxy all requests to `127.0.0.1:3000`:

Example `/etc/caddy/Caddyfile` (with `caddy-dns/cloudflare`):

```caddyfile
pharmaparichay.com, www.pharmaparichay.com, *.pharmaparichay.com {
  tls {
    dns cloudflare {env.CF_API_TOKEN}
  }
  reverse_proxy 127.0.0.1:3000
}
```
