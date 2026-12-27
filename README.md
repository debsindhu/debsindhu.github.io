# Debsindhu Bhowmik — academic research website

**Release v2.0** (successor to the V34 development edition).

This is a redesigned version of the supplied Jekyll GitHub Pages repository, not a new website framework. Existing academic text, original content images, social links, CNAME and tracking configuration are retained; the homepage and Publications have been redesigned. The original publications Markdown is archived under docs/archive (excluded from deployment).

## 1. Try locally

Requires Ruby, Bundler and a supported GitHub Pages Jekyll environment. From the extracted repository root:

    bundle install
    bundle exec jekyll serve

Open http://localhost:4000/. If the legacy Gemfile lock cannot install on your Ruby version, use GitHub Pages' own build (or move to current github-pages gem in a separate test branch). The provided lockfile is from the original website. Do not upload a generated _site directory over the source.

## 2. Deploy to the existing GitHub repository

1. Make a backup or branch of your current repository. Keep .git, branch settings, CNAME and any changes added after the uploaded archive.
2. Extract this ZIP. Copy its contents (including hidden folders if present) into the root of a working branch of the existing debsindhu/debsindhu.github.io repository. **Do not copy the outer archive folder.**
3. Remove the old root publications.md (its content is preserved in docs/archive). Do not leave both old and new pages at /publications/.
4. Commit and push the branch. Review the diff before merging into the GitHub Pages source branch; Settings > Pages should keep your existing source branch and root directory. Avoid changing DNS or the CNAME (debsindhu.com).
5. Wait for the Pages deployment, then check Home, all menus, /publications/, /publication/, /research/, /contact/, mobile layout, links and tracking.

## 3. Maintain content

- Home: index.html
- Shared visual system: assets/css/site.css
- Navigation: _includes/modern-nav.html
- Footer: _includes/modern-footer.html
- About/research/opportunities pages: the existing root Markdown files. Front matter controls title, subtitle, section and optional hero_image.
- New image files: assets/img/ (WebP optimized). Conceptual scientific art and cityscapes are illustrative; original research figures and campus/portrait photographs are separate. Images under img/ remain for legacy URL compatibility; the non-web presentation img/fig.pptx is excluded from Jekyll output.
- HTML is used for the homepage and dashboard; Markdown is best for ordinary academic content. Both use the shared Jekyll layout.
- The old menu's page names, paths and .html aliases are preserved. The existing misspelled proffesional_involvement route is retained; professional_involvement is an alias.

## 4. Single JSON publication feed

The Publications page and homepage both read `data/publications.json`. The current file retains the supplied citation data (85 records) with reviewed research-theme assignments. The page displays only the supplied profile metrics and individual citation counts, not live Google Scholar or OpenAlex counts. No source switcher. Additional source-aware fields, if any, are not rendered.

Generate the next JSON using your separate workflow. Replace the file in your GitHub test branch. The four-theme classification uses `data/theme_rules.json`: existing valid themes take priority, reviewed title matches and keyword rules supply fallbacks. Multiple themes per publication are supported. Optionally run `python scripts/assign_publication_themes.py generated.json classified.json` before replacing the JSON.

For full instructions see docs/SINGLE_JSON_WEBSITE.md. Previous citation audit reports and source-aware generator remain for optional archival/reference use; the website does not run the generator.

## 5. Analytics and domain

Original _config.yml keys gtag and google_analytics (UA-125400111-1), and Google Tag Manager/Matomo include files are retained. Universal Analytics no longer processes new standard hits. Add a real GA4 web stream Measurement ID to google_analytics_ga4 in _config.yml (G-...), using your existing analytics account. The shared layout uses that GA4 ID in preference to both legacy UA tags. Do not invent an ID. Verify page_view events in your GA4 Realtime report following deployment. The private preview has analytics disabled so test traffic does not affect the production site.

Your CNAME (debsindhu.com) is unchanged. The canonical site URL was set to https://debsindhu.com to align with it; if you use GitHub's default domain instead, change url in _config.yml. The archive does not alter any actual GitHub settings, existing site, tracking property or DNS.

## 6. Notes for long-term maintenance

- Existing page text is carried over from the supplied repository; dates, old job links, current positions, awards and funding details must be reviewed before publication.
- The research overview and publication filters use matching four-theme classifications, including polymers and polyelectrolytes within Soft Matter & Materials.
- Citation history in the input is all zeros; the dashboard does not interpret that as real annual zero citation counts.
- The supplied archive uses older Jekyll dependencies (Gemfile.lock). The redesign uses standard Liquid/Jekyll layouts and plain JS, with no new JS build dependency. Run the actual GitHub Pages build on a test branch before replacing production.

## Version 18
Research platforms, featured publications, research vision, site-wide search, dark mode and expanded funding filters. See [V18 guide](docs/V18_PLATFORMS_AND_IMPACT.md).

## Version 19
Four research platforms and expanded publication foundations. After manually refreshing `data/publications.json`, optionally run `python scripts/update_platform_publications.py` to refresh MolGenix and CVAE's author-based platform links. Other publication data and filters remain driven by the same JSON.

## Version 20
The top six cited published articles/conference papers are now generated directly from the publication JSON on page load. An accepted MOLGENIX conference paper is listed separately on the platforms page because the current JSON lacks it. The platform refresh script will stop displaying the separate acceptance entry once the exact title arrives in the JSON. CVAE now features examples from real biological research, including the Gaucher disease study.

## Version 22
The Selected advances across research themes grid merges the six citation-ranked published papers with the curated highlights, deduplicating titles and displaying no citation counts on these cards. Aggregate metrics and the searchable publication explorer remain unchanged. Platform publication summaries no longer display paper totals.


## Version 33 — scientific identity, intellectual journey and quality checks

The homepage highlights the four-part professional identity and connecting statement while preserving the Version 32 scientific motivation. The journey page connects the historical career milestones to scientific insights, with corresponding links from the profile. The actual career appointment and education records remain unchanged.

For a production readiness check:
1. Run `python -m unittest discover -s tests -q`.
2. Build with `bundle exec jekyll build`.
3. Run `python scripts/audit_site_links.py _site` to inspect generated HTML links, image references, anchors and duplicate IDs.
4. Set a valid user-owned GA4 measurement ID if analytics are desired; check Realtime after deploying to the intended domain. No measurement ID is provided by the redesign.
5. Test mobile navigation, theme selection, funding filters and publication filters on the staging site. Verify external links, funder disclosure and award details before merging.

The deployed pages use optimized WebP assets. Legacy images remain in the archive and are served for backwards compatibility; tests, scripts, documentation and the non-web PowerPoint file are excluded from Jekyll output. No actual production GitHub, DNS or analytics property changes are performed.
