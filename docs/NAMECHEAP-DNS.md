# Namecheap DNS for dawn-brief.xyz

After the SWAS box is created you'll have a **public IP**. Point these records at it so Caddy can
obtain Let's Encrypt certificates automatically.

## Steps (Namecheap → Domain List → dawn-brief.xyz → **Advanced DNS**)

1. **Delete the two default parking records:**
   - `CNAME  www → parkingpage.namecheap.com`
   - `URL Redirect  @ → http://www.dawn-brief.xyz/`

2. **Add these Host Records** (replace `<SERVER_IP>` with the SWAS public IP):

   | Type | Host | Value | TTL |
   |------|------|-------|-----|
   | A Record | `@`   | `<SERVER_IP>` | Automatic |
   | A Record | `app` | `<SERVER_IP>` | Automatic |
   | A Record | `api` | `<SERVER_IP>` | Automatic |
   | A Record | `s3`  | `<SERVER_IP>` | Automatic |

   - `app.dawn-brief.xyz` → dashboard
   - `api.dawn-brief.xyz` → API
   - `s3.dawn-brief.xyz` → MinIO (hotel photos)
   - `@` (apex) → redirects to the dashboard

3. Set TTL to **1 min** while testing (switch back to Automatic later) to speed up propagation.

4. Wait for propagation (a few minutes). Verify:
   ```bash
   dig +short app.dawn-brief.xyz   # should return <SERVER_IP>
   ```

5. Once DNS resolves, Caddy issues TLS certs on first request — no action needed. Then:
   ```bash
   curl https://api.dawn-brief.xyz/api/health
   ```

## Notes
- Ports 80 and 443 must be open on the SWAS firewall (the provision script opens 22/80/443).
- Let's Encrypt validates over HTTP/80, so DNS must resolve **before** certs can issue.
