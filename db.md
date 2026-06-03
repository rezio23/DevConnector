# MongoDB Connection Notes

## Connection String

Use `mongodb+srv://` protocol (not `mongodb://`) for Atlas clusters. Atlas uses DNS SRV records for replica set discovery, which only works with the `+srv` protocol.

```
mongodb+srv://<user>:<password>@<cluster>.<id>.mongodb.net/?retryWrites=true&w=majority
```

Do not include `directConnection=true` with `mongodb+srv://` — they are incompatible.

## DNS Resolution

The system DNS may block Node.js from resolving Atlas hostnames. If you see `ECONNREFUSED` from DNS lookups, set Google DNS before connecting:

```js
const dns = require('dns');
dns.setServers(['8.8.8.8']);
```

This only affects the current Node.js process — system-wide DNS is unchanged.

## IP Whitelist

Atlas requires your current public IP to be whitelisted under **Network Access** in the Atlas UI. To find your current IP:

```bash
curl https://api.ipify.org
```
