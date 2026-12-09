# Eirametis domain launch — pending approval

Primary proposed canonical domain: https://eirametis.com. Secondary: https://eirametis.net, permanent HTTPS redirect to .com preserving paths and query strings where feasible. Also configure www variants. GitHub Pages supports one custom domain per site; use the domain provider or a separate redirect service for .net. Do not point both apex domains at the same Pages site expecting both to work independently.

## Before launch
- Confirm registrar/DNS provider and export existing DNS records. Preserve MX, SPF, DKIM, DMARC and unrelated services.
- Verify domain ownership in GitHub; review current GitHub Pages configuration and current official instructions.
- Approve public content, contact details, privacy/legal notices, accessibility, mobile and browser tests, downloads and Metis local-only behaviour. Confirm translations or launch English only explicitly.
- Configure .com custom domain and DNS only after explicit cutover approval; enable HTTPS and test apex/www.
- Once .com works, configure HTTPS permanent redirect for .net and www.net at provider. Keep old hosting until redirect and rollback tested.
- Update canonical URLs, sitemap and search console after domain confirmation. Do not enable external AI; backend endpoint remains empty. If deployed later, review CORS for new origin.
- Rollback: restore saved DNS/hosting configuration and prior GitHub Pages settings; archive branch archive/renaissance-v3 preserves prior design.

No DNS, custom domain, hosting or redirect changes have been made by this commit.

Reference: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site
